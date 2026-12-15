const fs=require('node:fs');
const {parseCalendar,through}=require('../web/update');
const file='web/holidays.js';
const csv=new TextDecoder('shift_jis',{fatal:true}).decode(fs.readFileSync(process.argv[2]));
const data=parseCalendar(csv,require('../'+file));
console.log('Verified through',through(data));
fs.writeFileSync(file,'const holidays = '+JSON.stringify(data,null,2)+";\nif(typeof module!=='undefined') module.exports=holidays;\n");
