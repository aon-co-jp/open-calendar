const fs=require('node:fs');
const files=require('node:child_process').execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);
const name='壁カレ（オープン・ソース版）';
for(const file of files){
  const text=fs.readFileSync(file,'utf8');
  if(text.replaceAll(name,'').includes(name.split('（')[0])) throw Error(file);
}
console.log('Product name verified across',files.length,'files');
