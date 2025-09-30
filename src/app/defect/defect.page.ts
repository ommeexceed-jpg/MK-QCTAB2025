import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { LeafletDirective,LeafletModule  } from '@bluehalo/ngx-leaflet';
import { DatabaseService } from '../services/database.service';
import { StringUtil } from '../utils/string.util'; 
import { FileUtil } from '../utils/file.util';

import * as L from "leaflet";
import { IonicModule, NavController } from '@ionic/angular'; 
import { Router } from '@angular/router'; 

@Component({
  selector: 'app-defect',
  templateUrl:'./defect.page.html',
  styleUrls: ['./defect.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule,IonicModule,LeafletDirective, LeafletModule]
})

export class DefectPage implements OnInit {
  windowsHeight:any = "";
  windowsWidth:any = "";
  request_dt_docstatus = 'A';

  //plan load//
  definedLayers:any = [] // map laout
  plans:any = [];  // menu plan list
  defects:any =[]; // menu defects list
 
  fn:any= {
    show:false
  };    // function data modal
  pageQ3:any = {
    scoreCss: 'ion-success',
    scoreColor: "#5cb85c;",
    scoreWarn:'',
    scoreShowCss:'',
    isDel: false
  };    // all variable use
 
  req_dfd_id:any
  plan_id:any
  pin_num:any
  floor_current :any;   
  lat:any
  lng:any
  pageParam:any    
  map:any 
  userProfile:any={} 
  maxBounds:any;

  constructor(private route: ActivatedRoute 
        ,private database: DatabaseService
        ,private stringUtil:StringUtil 
        ,private fileUtil:FileUtil  
        ,private cdr: ChangeDetectorRef
        ,private router: Router
        ,private navCtrl: NavController
  ) {
      this.route.queryParams.subscribe(params => {
        this.pageParam = params;  
      });  
  } 

  async ngOnInit() { 
    this.windowsHeight = window.innerHeight;  
    this.windowsWidth = window.innerWidth;
    this.maxBounds = L.latLngBounds([[-667, -240], [667, 240]]);
    this.userProfile = this.stringUtil.getUserProfile(); 
    this.calcPoint(false); 
 
  } 
  oldXYtoNewLN(x:any,y:any){  
    var pointXY = L.point(x+80, y-320); 
    var latlng = this.map.layerPointToLatLng(pointXY);   
    var nlat = latlng.lat * Math.cos(-45.4) - latlng.lng* Math.sin(-45.4);
    var nlng = latlng.lng * Math.cos(-45.4) + latlng.lat* Math.sin(-45.4);   
    
    return  [nlat,nlng]
  }
  newLNToOldXY(lan:any,lng:any){  
    var nlat = lan * Math.cos(45.4) - lng* Math.sin(45.4);
    var nlng = lng * Math.cos(45.4) + lan* Math.sin(45.4);   
    var pointXY = this.map.latLngToLayerPoint([nlat,nlng]); 
    var nX=  pointXY.x-80; 
    var nY=  pointXY.y+320;  
    return [nX,nY];
  }
  async ionViewWillEnter() {   
  
    const backFromPage =  this.stringUtil.getBackFromPage();
    if(backFromPage == 'plan'){ 
      const planSelected = this.stringUtil.getPlanSelected(); 
      if(planSelected!=undefined  && planSelected.plan != undefined && planSelected.plan.model_img_path.length>0){ 
        this.planSel(planSelected.plan, false); 
      }
      else{
        this.planSel(this.plans[0], false); 
      }
    } 
    else if(backFromPage == 'defectlist'){ 
      const defectSelected = this.stringUtil.getDefectSelected(); 
      if(defectSelected !=undefined  && defectSelected.pin_num != undefined && defectSelected.pin_num>0){          
        this.req_dfd_id = defectSelected.req_dfd_id;
        this.pin_num = defectSelected.pin_num;
    
        this.gone('defectuse');
      }  
    }  
    else if(backFromPage == 'defectuse'){  
      this.req_dfd_id = undefined;
      this.pin_num = undefined;
      this.lat = undefined;
      this.lng = undefined;
    } 
    else if(backFromPage == 'defectuseCompleted'){ 
  
      const marker = this.stringUtil.getMarker(); 
      if(marker!=undefined  && marker.pin_num != undefined && marker.pin_num >0){    
     
        this.pin_num = marker.pin_num;
        await this.delMaker(true);  
        await this.calcPoint(true); 
        await this.defectList(); 
        this.cdr.detectChanges();
      }  
    }   
    else if(backFromPage == 'defectuseDeleted'){        
      await this.delMaker(true);  
      await this.calcPoint(true); 
      await this.defectList();  
      this.cdr.detectChanges();      
    } 
    else if(backFromPage == 'defectcheckComplete'){  
      this.calcPoint(true); 
    }
    else if(backFromPage == 'pjsingCompleted') {
      const sign = this.stringUtil.getSign(); 
      this.plans[0].checked_by =  sign.checked_by ;
      this.plans[0].checked_sign_desc = sign.checked_sign_desc;
      this.plans[0].checked_sign_image = sign.checked_sign_image;      
    } 
  } 

  destroyPage () {
    this.windowsHeight = "";
    this.windowsWidth ="";
    this.request_dt_docstatus= '';
    this.pageQ3 ={};    // all variable use
    this.req_dfd_id={};
    this.plan_id= undefined
    this.pin_num= undefined
    this.floor_current= undefined
    this.lat= undefined
    this.lng= undefined
    try{sessionStorage.setItem('defectlist','');}catch(e){}
    try{sessionStorage.setItem('sign','');}catch(e){}
    try{sessionStorage.setItem('editImg','');}catch(e){}
    try{sessionStorage.setItem('defectSelected',''); }catch(e){}
    try{sessionStorage.setItem('marker',''); }catch(e){}
    
    this.plans = [];  // menu plan list
    this.defects=[]; // menu defects list 
    this.definedLayers = [] // map laout
    this.fn= {};    // function data modal
  }

  gone(iform:any) {
 
    if(iform=='dash'){ 
      this.navCtrl.back(); 
    }
    else if(iform=='plan'){
      this.router.navigate(['/plan'], {queryParams:{request_dt_id:this.pageParam.request_dt_id} });
    }
    else if(iform=='defectlist'){
      sessionStorage.setItem('defectlist',  JSON.stringify(this.defects));   
      this.router.navigate(['/defectlist'], {queryParams:{request_dt_id:this.pageParam.request_dt_id}});  
    }
    else if(iform=='defectuse'){ 
       this.router.navigate(['/defectuse'], { queryParams:{
         request_dt_id: this.pageParam.request_dt_id
        ,req_dfd_id: this.req_dfd_id
        ,pin_num: this.pin_num
        ,floor: this.floor_current
        ,plan_id: this.plan_id 
        ,lat: this.lat
        ,lng: this.lng
        ,q_num:this.pageParam.q_num
        ,unit_id:this.pageParam.unit_id
      }});
    }
    else if(iform=='defectcheck'){  
      this.router.navigate(['/defectcheck'], { queryParams:{
        request_dt_id: this.pageParam.request_dt_id
      }});
    }
    else if(iform=='pjsign'){

      var checked_by="";
      var checked_sign_desc="";
      var checked_sign_image="";

      if(this.plans!=undefined && this.plans.length>0){
        checked_by = this.plans[0].checked_by;
        checked_sign_desc = this.plans[0].checked_sign_desc;
        checked_sign_image = this.plans[0].checked_sign_image;        
      }

      this.router.navigate(['/pjsign'], { queryParams:{
        request_dt_id: this.pageParam.request_dt_id,
        scoreColor : this.pageQ3.scoreColor,
        scoreShow : this.pageQ3.scoreShow,
        scoreWarn : this.pageQ3.scoreWarn,
        checked_by:checked_by,
        checked_sign_desc:checked_sign_desc,
        checked_sign_image:checked_sign_image
      }});
    }
    
  }//end gone 

  async onAddMarker(map:any){
    var oldXY = this.newLNToOldXY(map.latlng.lat,map.latlng.lng);

    this.lat = oldXY[0];
    this.lng = oldXY[1];  

    // //console.log(">>onAddMarker  x,y: "+  map.containerPoint.x +" , "+ map.containerPoint.y );
    // //console.log(">>onAddMarker latlng: "+  map.latlng.lat  +" , "+ map.latlng.lng );

    this.gone('defectuse');
  }
  async onMapReady(map:any) {   
    this.map = map; 
    this.map.setMaxBounds(this.maxBounds);   
    this.map.setZoom(1.8);
    this.map.setMinZoom(1.8); 

    this.plans =  await this.database.getPlan(this.pageParam.request_dt_id);
    if(this.plans!=undefined && this.plans.length>0){ 
      this.planSel(this.plans[0], true);
    }  
    //fortest 
    // var imageBounds: L.LatLngBoundsExpression = [[-667, -375], [667, 375]];   
    // L.imageOverlay("https://qc.mk.co.th/Inspection/Resource/image/model/C019112/DS138(3)-V1_MP_R_6.jpeg", imageBounds, {interactive: true}).addTo(this.map);
    // this.map.fitBounds(imageBounds); 
    // this.addMaker(1,1,50,50,1); 
  }


  async planSel(plan:any,isInit:boolean){ 
    
     var that = this;    
    
     if(plan.model_img_path != undefined && plan.model_img_path.length>0){

        this.floor_current= plan.floor;
        this.plan_id = plan.plan_id;

        // this.fileUtil.getImageDimensions(plan.model_img_path,function(imgWidth:number,imgHeight:number){ 
        
          // var imageBounds  = L.latLngBounds([[-667, -300], [667, 300]]);
          //var imageBounds: L.LatLngBoundsExpression = [[-667, -375], [667, 375]];          
          // //console.log("imgWidth,imgHeight " + imgWidth+" , "+imgHeight);
          // var imageBounds  = L.latLngBounds([[0, imgWidth], [imgHeight, 0]]);
          // that.maxBounds = imageBounds;
          L.imageOverlay(plan.model_img_path, that.maxBounds).addTo(that.map) 
          that.map.fitBounds(that.maxBounds);  
      
          if(!isInit){
            that.delMaker(true);          
          } 
          that.defectList();  
        // });
     } 

  }

  // ------ Maker -------//

  addMaker(req_dfd_id:any,pin_num:any,lat:any,lng:any,pin_staus:any) {
 
    var that = this;
    if(this.stringUtil.isNumeric(lat) && this.stringUtil.isNumeric(lng)){
           
      // //console.log("pin_num: "+pin_num +" >lat: " + parseFloat(lat)+" >lng: " + parseFloat(lng));  
      
      var pinImg = this.stringUtil.getPinImage(pin_staus);
      var cssMarker = "height:38px;width:30px;text-align:center;padding-top:2px;background-image:url("+pinImg+");background-size:100% auto;";

      var iconMarker ="<div style='"+cssMarker+"'>"
                      + "<p style='color:#fff;padding-top:1px;font-weight:bold;font-size:120%;'>"+pin_num+"</p>"
                      +"</div>";

      var addMarker = L.divIcon({
        html: iconMarker
      });
 
      var newLN = this.oldXYtoNewLN(lat,lng);   

      L.marker([newLN[0],newLN[1]],  { icon: addMarker })
                      .addTo(this.map)
                      .on('click', editDefect);    

      function editDefect() {   
        that.req_dfd_id = req_dfd_id;
        that.pin_num = pin_num;        
        that.gone('defectuse');
      }
    }
  }

  delMaker(delAll:boolean){ 
    this.req_dfd_id = undefined;
    this.pin_num = undefined;
    this.lat = undefined;
    this.lng = undefined;

    this.map.eachLayer((layer:L.Marker) => { 
      if (layer instanceof L.Marker) {
        if(delAll){ 
          layer.remove(); 
        }
        else{ 
          if(layer.getElement()?.innerText == this.pin_num){
            layer.remove();
            return;
          }
        }
      }
    }); 
  } //end delete marker

  async defectList(){ 
    //fortest
    // plan.plan_id = 1064;  
    let result = await this.database.getDefectList(this.pageParam.request_dt_id,this.plan_id,this.userProfile.user_code);      
    this.defects =[]; 
    for(let item of result){  
      this.addMaker(item.req_dfd_id,item.pin_num,item.x,item.y, item.pin_status);
      this.defects.push({ 
         pin_num:item.pin_num
        ,defect_main_name:item.defect_main_name
        ,defect_second_name:item.defect_second_name
        ,defect_detail_name:item.defect_detail_name
        ,pin_status:item.pin_status
        ,req_dfd_id:item.req_dfd_id
        ,point:item.point
        ,special_status: item.special_status
        ,pin_img: this.stringUtil.getPinImage(item.pin_status)
      });
    }       
    this.cdr.detectChanges();
  } 

  async calcPoint(isCal:boolean){
    //-1 check function
    this.pageQ3.scoreShowCss ="margin-top:15px; font-size:10pt;"
    const resReqAudit =await this.database.getHeadReqAudit(this.pageParam.request_dt_id,this.userProfile.user_code);
    
    if(resReqAudit!=undefined && resReqAudit.length>0 && resReqAudit[0].request_dt_docstatus == 'Y'){
      this.pageQ3.scoreShowCss ="margin-top:5px; font-size:10pt;"
      this.pageQ3.scoreShow = 'ไม่ประเมิน';
      this.pageQ3.scoreCss = 'ion-success';
      this.pageQ3.scoreColor= "#5cb85c;"
    }
    else{
      if(resReqAudit[0].function_result==1 || resReqAudit[0].function_result==2){
        this.pageQ3.scoreShowCss ="margin-top:5px; font-size:10pt;"
        if(resReqAudit[0].function_result==1){
          this.pageQ3.scoreShow = 'ผ่าน Func.';
          this.pageQ3.scoreCss = 'ion-success';
          this.pageQ3.scoreColor= "#5cb85c;"
        }
        else{
          this.pageQ3.scoreShow = 'ไม่ผ่าน Func.';
          this.pageQ3.scoreCss= 'ion-red';
          this.pageQ3.scoreColor= "#ef473a;"
        }
      }
      else{
      // 0. get uncheck group
        const resDFS = await this.database.getDefectSeondUnCheck(this.pageParam.request_dt_id,this.userProfile.user_code);

        var totScore = 100; // คะแนนเต็ม
        var calScore = 100; // คะแนนที่คิด

        if(resDFS!=undefined && resDFS.length>0){
        
          for(let item of resDFS){
            totScore -= item.dfg_total_score;
            calScore -= item.dfg_total_score;
          }//end loop

          if(totScore<=0){
            totScore =100;
            calScore =100;
          }
        }

      // 1. check green >=70%
        const resPoint = await this.database.getDefectPoint(this.pageParam.request_dt_id,this.userProfile.user_code);
        var isPlus   = false;
        var isNCheck = false;
        var isSp     = false;

        var totGroup = 0;
        var totPoint = 0;
        var oldGroup = 0;
        var pass_modify_score = 85;

        // get pin
        if(resPoint!=undefined && resPoint.length>0){

          pass_modify_score = resPoint[0].pass_modify_score;
          isPlus = true;
        
          //calc
          for(let item of resPoint){

            // change group//
            if(oldGroup != item.defect_group_id){
                if(totPoint >totGroup)
                  calScore =  calScore- totGroup;
                  else
                  calScore =  calScore- totPoint;
                totPoint = 0;
                totGroup = item.dfg_total_score;
                oldGroup = item.defect_group_id;
            }

            // ยกเว้นคิดคะแนน
            for(let itemDFS of resDFS){
              if(itemDFS.defect_group_id == item.defect_group_id){
                isNCheck = true;
              }
            }

            if(!isNCheck){
              if(!isPlus) // del point all
              {
                if(item.ad_detail_id==undefined||item.ad_detail_id==0){
                  if(item.pin_status==1)
                  totPoint += item.point;
                }
                else{
                  totPoint += item.point;
                }
              }
              else{ //del only pin red
                if(item.pin_status==1)
                  totPoint += item.point;
              }
            }

            isNCheck=false;

            if(item.pin_status==1 && item.special_status==1)
              isSp = true;
          }// end for

          // last row
          if(totPoint >totGroup)
            calScore =  calScore- totGroup;
          else
            calScore =  calScore- totPoint;

          if(calScore<0)
            calScore =0.00

          this.pageQ3.score = ((calScore/totScore)*100).toFixed(2);

          if(isSp){
            this.pageQ3.scoreWarn ='icon-warning-sign';
            this.pageQ3.scoreCss= 'ion-red';
            this.pageQ3.scoreColor= "#ef473a;"
          }
          else{
            this.pageQ3.scoreWarn='';
            if(this.pageQ3.score >= pass_modify_score){
              this.pageQ3.scoreCss= 'ion-success';
              this.pageQ3.scoreColor= "#5cb85c;"
            }
            else{
              this.pageQ3.scoreCss= 'ion-red';
              this.pageQ3.scoreColor= "#ef473a;";
            }
          }

        }// end if resPoint
        else{
          this.pageQ3.score = '100.00';
          this.pageQ3.scoreCss= 'ion-success';
          this.pageQ3.scoreColor= "#5cb85c;"
          this.pageQ3.scoreWarn = '';
        }

        if(isCal){
          this.pageQ3.scoreShow  = this.pageQ3.score;
          // update audit point //
          this.database.updAuditHead(this.pageParam.request_dt_id,this.userProfile.user_code,this.pageQ3.score);
        }
        else{
          this.pageQ3.scoreShow  = resReqAudit[0].total_check_score;
        } 

      }//end else function_result
    } // end else docstatus == 'Y'
  }

}

