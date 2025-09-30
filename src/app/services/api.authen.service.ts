import { Injectable } from '@angular/core';
import { CapacitorHttp ,HttpOptions, HttpResponse } from '@capacitor/core'; 
import { environment } from 'src/environments/environment';
import { AlertComponent } from '../component/alert.component';
import { StringUtil } from '../utils/string.util';
import { LoadingComponent } from '../component/loading.component';

@Injectable({
  providedIn: 'root'
})


export class ApiAuthenService { 
    constructor(private stringUtil: StringUtil,private alertComponent:AlertComponent,private loading:LoadingComponent) {} 

    hanndelNetwork(response:HttpResponse){
        let errMsg ="";
        let isSuccess = true;
        let data: any;
        this.loading.dismiss();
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
                    this.alertComponent.presentMsgWarn("ชื่อผู้ใช้งาน/รหัสผ่านไม่ถูกต้อง");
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

    async invokeLogin(user:any){
        this.loading.show();
        let playload = JSON.stringify({username:user.username,password:user.password,g: this.stringUtil.getUniqueId(4)});
        const options: HttpOptions = {
            url :environment.apiUrl + '/QC/LoginHandler',
            headers: this.stringUtil.getHttpHeaders(),
            data: playload,
        };      
        //console.log("invokeLogin : ",JSON.stringify(options));
        const response = this.hanndelNetwork(await CapacitorHttp.post(options));         
        return response;
    }

}