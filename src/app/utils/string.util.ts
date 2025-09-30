import { Injectable } from "@angular/core"; 
import {formatDate} from '@angular/common';

@Injectable({
  providedIn: 'root'
})

export class StringUtil { 

    isEmpty(strVal:any){
      try{
       if(strVal.toString()!=undefined && strVal.toString() !=null && strVal.toString() !="" && strVal.toString().trim().length>0){
          return false;
        }
        else{
         return true;
        }
      }catch(e){return false;} 
    }

    isNumeric(n:any) { 
      return !isNaN(parseFloat(n)) && isFinite(n);
    }

    replaceSpicalSymbol(val:string){
        return val.replace(/["'\\r\\n$]/g, '');
    }
    getHttpHeaders(){   
        return {'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8'}; 
    }
    getHttpFileHeaders(){   
        return {'X-Requested-With':'XMLHttpRequest','Content-Type':'multipart/form-data;'}; 
    }
    getUniqueId(parts: number): string {
        const stringArr = [];
        for(let i = 0; i< parts; i++){ 
        const S4 = (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
        stringArr.push(S4);
        }
        return stringArr.join('-');
    }
    getUserProfile(){
        var userProfile:any={};
        const userSessionString = sessionStorage.getItem('userProfile'); 
        if (userSessionString!=undefined && userSessionString.length>0) {
            userProfile = JSON.parse(userSessionString); 
        }
        return userProfile;
    } 
    getPlanSelected(){
        var planSelected:any={};
        const sessionString = sessionStorage.getItem('planSelected'); 
        if (sessionString!=undefined && sessionString.length>0) {
            planSelected = JSON.parse(sessionString); 
        }
        return planSelected;
    }
    getEditImage(){  
        return  sessionStorage.getItem('editImg');
    } 
    getEditDesc(){  
      const sessionString =  sessionStorage.getItem('editImgDesc');
      var defDesc:any = {};
      if (sessionString!=undefined && sessionString.length>0) {
        defDesc= JSON.parse(sessionString)
      }
        return defDesc;
    } 
    getDefectList(){
        var defectlist:any={};
        const sessionString = sessionStorage.getItem('defectlist'); 
        if (sessionString!=undefined && sessionString.length>0) {
            defectlist = JSON.parse(sessionString); 
        }
        return defectlist;
    }
    getDefectSelected(){
        var defectSelected:any={};
        const sessionString = sessionStorage.getItem('defectSelected'); 
        if (sessionString!=undefined && sessionString.length>0) {
            defectSelected = JSON.parse(sessionString); 
        }
        return defectSelected;
    }
    getMarker(){
        var marker:any={};
        const sessionString = sessionStorage.getItem('marker'); 
        if (sessionString!=undefined && sessionString.length>0) {
            marker = JSON.parse(sessionString); 
        }
        return marker;
    }
    getSign(){
        var sign:any={};
        const sessionString = sessionStorage.getItem('sign'); 
        if (sessionString!=undefined && sessionString.length>0) {
            sign = JSON.parse(sessionString); 
        }
        return sign;
    }
    getBackFromPage(){ 
        const sessionString = sessionStorage.getItem('backFromPage');  
        return sessionString;
    }
    clearSessionStorage(key:string){ 
      sessionStorage.removeItem(key); 
    }

    getNowDate(){   
      return formatDate(new Date(), 'yyyy-MM-dd HH:mm:ss', 'en');(new Date(),'yyyy-MM-dd HH:mm:ss');
    }

    getPinImage(pin_status:any){
      var path = "assets/img/";
      if(pin_status===2 ||pin_status=='2'){
        return path+'p-yellow.png'
      }
      else if(pin_status===3 ||pin_status=='3'){
        return path+'p-green.png';
      } 
      else if(pin_status===3 ||pin_status=='4'){
        return path+'p-pink.png'
      }
      else{
        return path+'p-red.png'
      }
    }

    getPinStatus(user_role:any){
      var statusList =[{
        value: 1,
        label: "ยังไม่แก้ไข"
      },{
        value: 2,
        label: "แก้ไขแล้ว"
      }];
      
      if(user_role.toString().toUpperCase() =="QCSTAFF"){
        statusList.push({
          value:3,
          label: "ผ่านการตรวจสอบ"
        });
      }
      return  statusList; 
    }
} 


 
