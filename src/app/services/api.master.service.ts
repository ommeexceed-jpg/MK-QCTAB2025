import { Injectable } from '@angular/core';
import { CapacitorHttp ,HttpOptions, HttpResponse } from '@capacitor/core'; 
import { environment } from 'src/environments/environment';
import { AlertComponent } from '../component/alert.component';
import { StringUtil } from '../utils/string.util';

@Injectable({
  providedIn: 'root'
})

export class ApiMasterService { 
  constructor(private stringUtil: StringUtil,private alertComponent:AlertComponent) {} 

  hanndelNetwork(response:HttpResponse){
    let errMsg ="";
    let isSuccess = true;
    let data: any;
    if(response==undefined){
      isSuccess =false; 
    }
    else if(response.status==undefined){
      isSuccess =false;
    }
    else{ 
        if(response.status!=200){
          this.alertComponent.presentApiError(response.status.toString());
          return undefined;
        }
        else{
          data = JSON.parse(response.data);
          if(data.success != "true"){
              isSuccess =false;
              errMsg = data.errmsg; 
              this.alertComponent.presentApiError(errMsg);
              return undefined;
           }  
        } 
    }  
    
    if(!isSuccess){
      this.alertComponent.presentNetworkError(errMsg);
      return undefined;
    }  
    
    return data;
  }

  async invokeAppDataVersion(){
    let playload = JSON.stringify({questionare_id:0,q_id:0,g: this.stringUtil.getUniqueId(4)});
    const options: HttpOptions = {
      url :environment.apiUrl + '/TabV2Master/appVersion',
      headers: this.stringUtil.getHttpHeaders(),
      data: playload,
    };      
    //console.log("invokeAppDataVersion : ",JSON.stringify(options));
    const response = this.hanndelNetwork(await CapacitorHttp.post(options)); 
    return response;
  }

  async invokeDefectMaster(defect_work:string | undefined,defect_type:string|undefined){    
    if(defect_work!== undefined && defect_type!=undefined){
      let playload = JSON.stringify({g:this.stringUtil.getUniqueId(4),defect_work:defect_work,defect_type:defect_type});
      const options: HttpOptions = {
        url :environment.apiUrl + '/TabV2Master/getDefectMaster',
        headers: this.stringUtil.getHttpHeaders(),
        data: playload,
      };      
      //console.log("invokeDefectMaster : ",JSON.stringify(options));
      const response = this.hanndelNetwork(await CapacitorHttp.post(options)); 
      return response;
    } 
    return undefined;
  }

  async invokeLocation(){     
    let playload = JSON.stringify({g:this.stringUtil.getUniqueId(4)});
    const options: HttpOptions = {
      url :environment.apiUrl + '/TabV2Master/getLocation',
      headers: this.stringUtil.getHttpHeaders(),
      data: playload,
    };      
    //console.log("invokeLocation : ",JSON.stringify(options));
    const response = this.hanndelNetwork(await CapacitorHttp.post(options)); 
    return response; 
  }

  async invokeQuestionare(){     
    let playload = JSON.stringify({g:this.stringUtil.getUniqueId(4)});
    const options: HttpOptions = {
      url :environment.apiUrl + '/TabV2Master/getQuestionare',
      headers: this.stringUtil.getHttpHeaders(),
      data: playload,
    };      
    //console.log("invokeQuestionare : ",JSON.stringify(options));
    const response = this.hanndelNetwork(await CapacitorHttp.post(options)); 
    return response; 
  }

  async invokeQuestionareByVersion(version_key_id:any){     
    let playload = JSON.stringify({g:this.stringUtil.getUniqueId(4),version_key_id:version_key_id});
    const options: HttpOptions = {
      url :environment.apiUrl + '/TabV2Master/getQuestionare',
      headers: this.stringUtil.getHttpHeaders(),
      data: playload,
    };      
    //console.log("invokeQuestionare : ",JSON.stringify(options));
    const response = this.hanndelNetwork(await CapacitorHttp.post(options)); 
    return response; 
  }
  async invokeQuestionareDetail(){     
    let playload = JSON.stringify({g:this.stringUtil.getUniqueId(4)});
    const options: HttpOptions = {
      url :environment.apiUrl + '/TabV2Master/getQuestionareDetail',
      headers: this.stringUtil.getHttpHeaders(),
      data: playload,
    };      
    //console.log("invokeQuestionareDetail : ",JSON.stringify(options));
    const response = this.hanndelNetwork(await CapacitorHttp.post(options)); 
    return response; 
  }
  async invokeQuestionareDetailByVersion(version_key_id:any){     
    let playload = JSON.stringify({g:this.stringUtil.getUniqueId(4),version_key_id:version_key_id});
    const options: HttpOptions = {
      url :environment.apiUrl + '/TabV2Master/getQuestionareDetail',
      headers: this.stringUtil.getHttpHeaders(),
      data: playload,
    };      
    //console.log("invokeQuestionareDetail : ",JSON.stringify(options));
    const response = this.hanndelNetwork(await CapacitorHttp.post(options)); 
    return response; 
  }
  async invokeQuestionareDefect(version_key_id:string){     
    let playload = JSON.stringify({g:this.stringUtil.getUniqueId(4),version_key_id:version_key_id});
    const options: HttpOptions = {
      url :environment.apiUrl + '/TabV2Master/getQuestionareDefect',
      headers: this.stringUtil.getHttpHeaders(),
      data: playload,
    };      
    //console.log("invokeQuestionareDefect : ",JSON.stringify(options));
    const response = this.hanndelNetwork(await CapacitorHttp.post(options)); 
    return response; 
  }
  async invokeQuestionarePoint(questionare_id:string,version_key_id:string){     
    let playload = JSON.stringify({g:this.stringUtil.getUniqueId(4),questionare_id:questionare_id,version_key_id:version_key_id});
    const options: HttpOptions = {
      url :environment.apiUrl + '/TabV2Master/getQuestionarePoint',
      headers: this.stringUtil.getHttpHeaders(),
      data: playload,
    };      
    //console.log("invokeQuestionarePoint : ",JSON.stringify(options));
    const response = this.hanndelNetwork(await CapacitorHttp.post(options)); 
    return response; 
  }
} 
 

