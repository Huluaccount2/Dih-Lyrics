import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';

const here=path.dirname(fileURLToPath(import.meta.url));
export const source=path.resolve(process.env.EQUICORD_SOURCE || path.join(here,'source'));
const plugin='src/userplugins/accountPanelServerProfile';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');

async function files(root,prefix=''){
 const result=[];
 for(const row of await fs.readdir(path.join(root,prefix),{withFileTypes:true})){
  const relative=path.posix.join(prefix,row.name);
  if(row.isSymbolicLink())throw Error('Plugin backups cannot contain symbolic links');
  if(row.isDirectory())result.push(...await files(root,relative));
  else if(row.isFile())result.push(relative);
 }
 return result.sort();
}

function destination(root,relative){
 if(typeof relative!=='string'||!relative||relative.includes('\\')||relative.split('/').some(p=>p==='..'||p==='.'||!p))throw Error('Invalid backup path');
 const target=path.resolve(root,relative);
 if(!target.startsWith(path.resolve(root)+path.sep))throw Error('Backup path escapes its folder');
 return target;
}

export async function snapshot(root=source,storage=here){
 const folder=path.join(root,plugin),entries={};
 for(const relative of await files(folder)){
  const data=await fs.readFile(destination(folder,relative));entries[relative]=hash(data);
  const target=destination(path.join(storage,'plugin'),relative);await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,data);
 }
 const banner=await fs.readFile(path.join(root,'dist/desktop/patcher.js'),'utf8');
 const baseCommit=banner.match(/^\/\/ Equicord ([a-f0-9]{40})/)?.[1];
 if(!baseCommit)throw Error('Cannot identify the installed Equicord build');
 await fs.writeFile(path.join(storage,'manifest.json'),JSON.stringify({version:1,baseCommit,developmentBuild:true,plugin,files:entries},null,2)+'\n');
 return Object.keys(entries).length;
}

export async function verify(root=source,storage=here,restore=false){
 const manifest=JSON.parse(await fs.readFile(path.join(storage,'manifest.json'),'utf8'));
 if(manifest.version!==1||manifest.plugin!==plugin||!manifest.files||!Object.keys(manifest.files).length)throw Error('Invalid preservation manifest');
 const pending=[];
 for(const [relative,expected]of Object.entries(manifest.files)){
  const data=await fs.readFile(destination(path.join(storage,'plugin'),relative));
  if(hash(data)!==expected)throw Error('Backup checksum failed: '+relative);
  const target=destination(path.join(root,plugin),relative);
  let current;try{current=await fs.readFile(target);}catch(error){if(error.code!=='ENOENT')throw error;}
  if(current&&hash(current)!==expected)throw Error('Local plugin has changed; refusing to overwrite '+relative);
  if(!current){if(!restore)throw Error('Custom plugin is missing: '+relative);pending.push({target,data});}
 }
 for(const {target,data}of pending){await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,data);}
 return manifest;
}

async function build(){
 const manifest=await verify();
 const stamp=new Date().toISOString().replace(/[:.]/g,'-'),backup=path.join(here,'.private','build-before-'+stamp);
 await fs.mkdir(backup,{recursive:true});await fs.cp(path.join(source,'dist/desktop'),backup,{recursive:true});
 const code=await new Promise((resolve,reject)=>{
  const child=spawn(process.execPath,['scripts/build/build.mjs','--dev'],{cwd:source,stdio:'inherit',env:{...process.env,EQUICORD_HASH:manifest.baseCommit,EQUICORD_REMOTE:'Equicord/Equicord'}});
  child.on('error',reject);child.on('exit',resolve);
 }).catch(async error=>{await fs.cp(backup,path.join(source,'dist/desktop'),{recursive:true});throw error;});
 const renderer=await fs.readFile(path.join(source,'dist/desktop/renderer.js'),'utf8');
 if(code!==0||!renderer.includes('src/userplugins/accountPanelServerProfile')){
  await fs.cp(backup,path.join(source,'dist/desktop'),{recursive:true});throw Error('Build failed or custom plugin was omitted. Previous build restored.');
 }
 console.log('Custom plugin preserved and included. Restart Discord to activate.');
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  const command=process.argv[2]||'check';
  if(command==='snapshot')console.log('Backed up '+await snapshot()+' plugin files.');
  else if(command==='check'||command==='restore'){await verify(source,here,command==='restore');console.log('Custom plugin files and backup checksums match.');}
  else if(command==='build')await build();
  else throw Error('Use check, restore, build or snapshot');
 }catch(error){console.error(error.message);process.exitCode=1;}
}
