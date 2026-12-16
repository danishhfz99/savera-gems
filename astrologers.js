/* Astrologers, fees and free times. The site reads only this file, so a backend or a sheet can write it later.
   hours: day of week (0 Sunday to 6 Saturday) -> free start times. off: closed dates "YYYY-MM-DD".
   sample: true shows "Sample times" on the page. Remove it once real times are in. */
window.ASTROLOGERS=[
 {id:"subrata",name:"Subrata Bose",fee:800,img:"img/subrata.webp",profile:"astrologer.html",
  lines:["Vedic, KP, Navamsa and Bhrigu Nandi Nadi","Consults in Bengali"],sample:true,off:[],
  hours:{1:["11:00","12:00","17:00"],3:["11:00","12:00","17:00"],5:["15:00","16:00","18:00"],6:["12:00","13:00"]}},
 {id:"second",name:"Second astrologer",fee:null,lines:["Profile being added","Speciality and languages to follow"],hours:{},off:[]},
 {id:"third",name:"Third astrologer",fee:null,lines:["Profile being added","Speciality and languages to follow"],hours:{},off:[]}
];
