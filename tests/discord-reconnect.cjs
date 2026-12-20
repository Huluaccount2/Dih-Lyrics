const {test} = require("node:test")
const assert = require("node:assert/strict")
const {EventEmitter} = require("node:events")
const Module = require("node:module")
const original = Module._load
const sockets = []
const Settings = {credentials:{token:""},gateway:{enabled:true}}
class Socket extends EventEmitter {
    constructor(url) { super(); this.url = url; sockets.push(this) }
    close() {}
    send() {}
}
Module._load = function (id, ...args) {
    if (id === "ws") return {default:Socket, __esModule:true}
    if (id === "./Debug") return {Debug:{write(){}}}
    if (id === "./Settings") return {Settings}
    return original.call(this,id,...args)
}
const {GatewayPresenceClient} = require("../dist/GatewayPresenceClient")
const {GatewayStatusClient} = require("../dist/GatewayStatusClient")
const {StatusChanger} = require("../dist/StatusChanger")
Module._load = original
for (const Client of [GatewayPresenceClient, GatewayStatusClient]) {
    test(Client.name + " cancels timers and stops on rejection", t => {
        t.mock.timers.enable({apis:["setTimeout","setInterval"]})
        t.mock.method(Math,"random",()=>0.5)
        const token = Settings.credentials.token = Client.name
        const client = new Client(token)
        const before = sockets.length
        client.connect()
        const first = sockets.at(-1)
        first.emit("message", JSON.stringify({op:10,d:{heartbeat_interval:40000}}))
        first.emit("close",1006,"")
        t.mock.timers.tick(2000)
        assert.equal(sockets.length,before+2)
        assert.equal(new URL(sockets.at(-1).url).searchParams.get("encoding"),"json")
        sockets.at(-1).emit("close",4004,"")
        new Client(token).connect()
        t.mock.timers.tick(60000)
        assert.equal(client.heartbeatTimer,null)
        assert.equal(sockets.length,before+2)
        const replacement = new Client(Settings.credentials.token = token+"-replacement")
        replacement.connect()
        sockets.at(-1).emit("close",1006,"")
        replacement.disconnect()
        t.mock.timers.tick(60000)
        assert.equal(sockets.length,before+3)
    })
}
test("401 stops repeated status requests and source-switch fallback", async t => {
    const token = Settings.credentials.token = "fixture"
    Settings.gateway.enabled = false
    const changer = Object.create(StatusChanger.prototype)
    changer.resolveStatusEmoji = () => ""
    changer.parseEmoji = () => ({id:null,name:null})
    const request = t.mock.method(global,"fetch",async () => new Response("",{status:401}))
    await changer.changeStatusRequest("test",token,"")
    await changer.changeStatusRequest("again",token,"")
    await changer.clearStatusRequest(token)
    assert.equal(request.mock.callCount(),1)
    const before = sockets.length
    new GatewayPresenceClient(token).connect()
    assert.equal(sockets.length,before)
})
