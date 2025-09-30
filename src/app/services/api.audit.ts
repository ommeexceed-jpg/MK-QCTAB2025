import { Injectable } from '@angular/core';
import { CapacitorHttp ,HttpOptions, HttpResponse } from '@capacitor/core'; 
import { FileTransfer } from '@capacitor/file-transfer';
import { environment } from 'src/environments/environment';
import { AlertComponent } from '../component/alert.component';
import { StringUtil } from '../utils/string.util';
import { FileUtil } from '../utils/file.util';
import { LoadingComponent } from '../component/loading.component'; 
import { Directory, Filesystem } from '@capacitor/filesystem';

@Injectable({
  providedIn: 'root'
})


export class ApiAuditService { 
    constructor(private stringUtil: StringUtil
        ,private fileUtil:FileUtil
        ,private alertComponent:AlertComponent
        ,private loading:LoadingComponent) {} 

    hanndelNetwork(response:HttpResponse){
        let errMsg ="";
        let isSuccess = true;        
        let data: any;
        this.loading.dismiss();

        //console.log("response : ",JSON.stringify(response));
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

    async hanndelFileUploadNetwork(response:Response){
        let errMsg ="ส่งไฟลภาพไม่สำเร็จ ตรวจสอบการเชื่อมต่อ Internet";
        let respMsg= "";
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
            respMsg  = await response.text();
            if(!response.ok){                               
                this.alertComponent.presentApiError(errMsg +" , "+ respMsg);
                isSuccess =false;
                return undefined;
            }
            else if(response.ok && this.stringUtil.isEmpty(respMsg)){ //server error                             
                this.alertComponent.presentApiError(errMsg +" , "+ respMsg);
                isSuccess =false;
                return undefined;
            }
            else{ 
                data = respMsg
            } 
            //console.log(response.ok +" >> response ",respMsg);
        }
        
        if(!isSuccess){
            this.alertComponent.presentNetworkError(errMsg);
            return undefined;
        }  
        
        return data;
    }

    async invokePjRequest(user_code:string){
        this.loading.show();
        let playload = JSON.stringify({assign_by:user_code,type:"json",guid: this.stringUtil.getUniqueId(4)});
        const options: HttpOptions = {
            url :environment.apiUrl + '/QcList/listPjRequest',
            headers: this.stringUtil.getHttpHeaders(),
            data: playload,
        };      
        //console.log("invokePjRequest : ",JSON.stringify(options));
        const response = this.hanndelNetwork(await CapacitorHttp.post(options));         
        return response;
    }

    async invokePjRequestDetail(req_hd:any, user_code:string){
        this.loading.show();
        let playload = JSON.stringify({request_id:req_hd.request_id,assign_by:user_code,type:"json",guid: this.stringUtil.getUniqueId(4)});
        const options: HttpOptions = {
            url :environment.apiUrl + '/QcList/listPjRequestDetail',
            headers: this.stringUtil.getHttpHeaders(),
            data: playload,
        };      
        //console.log("invokePjRequestDetail : ",JSON.stringify(options));
        const response = this.hanndelNetwork(await CapacitorHttp.post(options));         
        return response;
    }

    async loadPjRequestDetail(guid:string,listUnit:any, user_code:string){
        this.loading.show();
        let playload = JSON.stringify({UnitSel:listUnit.join(","),create_by:user_code,guid: guid});
        const options: HttpOptions = {
            url :environment.apiUrl + '/QcLoad/loadPjRequest',
            headers: this.stringUtil.getHttpHeaders(),
            data: playload,
        };      
        //console.log("loadPjRequestDetail : ",JSON.stringify(options));
        const response = this.hanndelNetwork(await CapacitorHttp.post(options));         
        return response;
    }

    async lockDownload(guid:string, user_code:string){
        this.loading.show();
        let playload = JSON.stringify({create_by:user_code,guid: guid});
        const options: HttpOptions = {
            url :environment.apiUrl + '/Qc/lockDownload',
            headers: this.stringUtil.getHttpHeaders(),
            data: playload,
        };      
        //console.log("lockDownload : ",JSON.stringify(options));
        const response = this.hanndelNetwork(await CapacitorHttp.post(options));         
        return response;
    }

    async unlockDownload(user_code:string,arrSel:any){
        this.loading.show();
        let playload = JSON.stringify({arr_sel:arrSel.join("||") ,create_by:user_code,guid: this.stringUtil.getUniqueId(4)});
        const options: HttpOptions = {
            url :environment.apiUrl + '/Qc/unlockDownload',
            headers: this.stringUtil.getHttpHeaders(),
            data: playload,
        };      
        //console.log("unlockDownload : ",JSON.stringify(options));
        const response = this.hanndelNetwork(await CapacitorHttp.post(options));         
        return response;
    }
 
    async uploadSignImg(sign_img:any){   
       
        const fileName =  this.fileUtil.getFileName(sign_img.checked_sign_url);
        const blob = await this.fileUtil.getBlobTransfer(sign_img.checked_sign_url);
        const formData = new FormData();
        formData.append('file', blob, fileName); 
        formData.append('guid', sign_img.guid); 
        formData.append('request_dt_id', sign_img.request_dt_id);  
        formData.append('unit_id', sign_img.unit_id);  
        formData.append('fileKey', 'file');
        formData.append('fileName', fileName);
        formData.append('chunkedMode', 'false');
        formData.append('mimeType', 'image/jpg'); 
        formData.append('img_type', 'jpg');   

        // Using fetch API
        //console.log("uploadSignImg : ",JSON.stringify(formData));
       
        const response = this.hanndelFileUploadNetwork(await fetch(environment.apiUrl + '/upload/PostSign', {method: 'POST',body: formData}));
      
        return response;
    } 
 
    async uploadDfdImg(dfd_img:any){   
    
        const fileName = this.fileUtil.getFileName("audit/"+dfd_img.dfd_image_url);  
        const blob = await this.fileUtil.getBlobTransfer("audit/"+dfd_img.dfd_image_url); 
        const formData = new FormData();
        formData.append('file', blob, fileName); 
        formData.append('guid', dfd_img.guid); 
        formData.append('req_dfd_id', dfd_img.req_dfd_id);  
        formData.append('unit_id', dfd_img.unit_id);   
        formData.append('fileKey', 'file');
        formData.append('fileName', fileName);
        formData.append('chunkedMode', 'false');
        formData.append('mimeType', 'image/jpg'); 
        formData.append('img_type', 'jpg');    
        // Using fetch API
        //console.log("uploadDfdImg : ",JSON.stringify(formData));
      
        const response = this.hanndelFileUploadNetwork(await fetch(environment.apiUrl + '/upload/postfile', {method: 'POST',body: formData}));
           
        return response; 
    } 

    async saveQcAudit(dfh:any,dfs:any,dfd:any,fndt:any,
        fnsdt:any,fnstt:any,fm:any,guid:any,user_code:string){

        
        let playload = JSON.stringify({
            "DFH": dfh,
            "DFS": dfs,
            "DFD": dfd,
            "FNDT": fndt,
            "FNsDT": fnsdt,
            "FNsTT": fnstt,
            "UN" :  user_code,
            "guid": guid,
            "f": ''
        });

        const options: HttpOptions = {
            url :environment.apiUrl + '/QcSave/saveQcAudit',
            headers: this.stringUtil.getHttpHeaders(),
            data: playload,
        };      
        //console.log("saveQcAudit : ",JSON.stringify(options));
        const response = this.hanndelNetwork(await CapacitorHttp.post(options));       
        return response;
    } 
}