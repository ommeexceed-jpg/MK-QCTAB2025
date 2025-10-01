import { Injectable, signal, WritableSignal } from '@angular/core'; 
import {CapacitorSQLite, SQLiteConnection, SQLiteDBConnection}  from '@capacitor-community/sqlite';
import { ModelVersion } from '../model/model.version'; 
import { StringUtil } from '../utils/string.util';
 
const DB_NAME= 'qcdb';
const DB_VERSION= 1;
 
@Injectable({
  providedIn: 'root'
})

export class DatabaseService {  
  private sqllite : SQLiteConnection = new SQLiteConnection(CapacitorSQLite);
  private db!: SQLiteDBConnection; 
  private appVersion :WritableSignal<ModelVersion[]> = signal<ModelVersion[]>([]);
  constructor( private stringUtil:StringUtil) { 
   
  }

  async openDb() {  
 
    this.db = await this.sqllite.createConnection(
      DB_NAME,
      false,
      'no-encryption',
      DB_VERSION,
      false
    ); 
    const dbUri = await this.db.getUrl();
    //console.log('Database URI:', JSON.stringify(dbUri));
    await this.db.open(); 
  } 

  async dropSchema(){  
    if(this.db == undefined){  
      await this.openDb(); 
    }   
    await this.db.execute("DROP TABLE tm_QC_Version");
    await this.db.execute("DROP TABLE th_QC_User");
    await this.db.execute("DROP TABLE tm_QC_Project");
    await this.db.execute("DROP TABLE td_QC_UserProject");
    await this.db.execute("DROP TABLE td_QC_ModelPic");
    await this.db.execute("DROP TABLE th_QC_QWork");
    await this.db.execute("DROP TABLE th_QC_Location");
    //console.log("DROP MASTER");		  
    await this.db.execute("DROP TABLE th_QC_DefectMain");
    await this.db.execute("DROP TABLE td_QC_DefectSecondary");
    await this.db.execute("DROP TABLE td_QC_DefectDetail");
    await this.db.execute("DROP TABLE td_QC_DefectLocation");
    //console.log("DROP DEFECT");		  
    await this.db.execute("DROP TABLE th_QC_Questionare");
    await this.db.execute("DROP TABLE td_QC_QuestionareVersion");
    await this.db.execute("DROP TABLE td_QC_QuestionareDetail");
    await this.db.execute("DROP TABLE td_QC_QuestionareDefect");
    await this.db.execute("DROP TABLE td_QC_QuestionarePoint");
    //console.log("DROP QUESTIONARE");  
    await this.db.execute("DROP TABLE QC2_th_FunctionTemplte");
    await this.db.execute("DROP TABLE QC2_td_FunctionRevision");
    await this.db.execute("DROP TABLE QC2_td_FunctionTitle");
    await this.db.execute("DROP TABLE QC2_td_FunctionSubTitle");
    await this.db.execute("DROP TABLE QC2_td_FunctionDetail");
    await this.db.execute("DROP TABLE QC2_td_FunctionSubDetail");
    //console.log("DROP FUNCTION DOC"); 
    await this.db.execute("DROP TABLE th_QC_PJReqDoc");
    await this.db.execute("DROP TABLE td_QC_PJReqDocDFS");
    await this.db.execute("DROP TABLE td_QC_PJReqDocDFD");
    //console.log("DROP REQUEST SAVE"); 
    await this.db.execute("DROP TABLE th_QC_PJReqAudit");
    await this.db.execute("DROP TABLE td_QC_PJReqAuditDFS");
    await this.db.execute("DROP TABLE td_QC_PJReqAuditDFD");
    //console.log("DROP AUDIT SAVE");	  
    await this.db.execute("DROP TABLE td_QC_PJReqFunctionTitle");
    await this.db.execute("DROP TABLE td_QC_PJReqFunctionSubTitle");
    await this.db.execute("DROP TABLE td_QC_PJReqFunctionDetail");
    await this.db.execute("DROP TABLE td_QC_PJReqFunctionSubDetail");
    //console.log("END DROP DB"); 
    return true;
  }

  async createSchema(){  
      if(this.db == undefined){  
        await this.openDb(); 
      }   
      await this.db.execute("CREATE TABLE IF NOT EXISTS tm_QC_Version (version_id INTEGER primary key)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS th_QC_User (user_id INTEGER primary key, user_code TEXT, user_name TEXT, user_status INTEGER)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS tm_QC_Project (project_id INTEGER primary key, project_code TEXT, project_name TEXT, product_id INTEGER)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS td_QC_UserProject (user_project_id INTEGER primary key,  project_id INTEGER , user_id INTEGER)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS td_QC_ModelPic (plan_id INTEGER primary key,  project_id INTEGER , model_id INTEGER ,model_code TEXT, LR TEXT, floor TEXT, floor_index INTEGER,model_img_path TEXT,model_img_url TEXT, is_loaded INTEGER)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS th_QC_QWork (q_id INTEGER primary key,  q_name TEXT)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS th_QC_Location (location_id INTEGER primary key,  location_name TEXT)");
      //console.log("CREATE MASTER");
      await this.db.execute("CREATE TABLE IF NOT EXISTS th_QC_DefectMain (defect_main_id INTEGER primary key, defect_main_name TEXT, defect_type TEXT, defect_work TEXT)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS td_QC_DefectSecondary (defect_second_id INTEGER primary key, defect_main_id INTEGER, defect_second_name TEXT)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS td_QC_DefectDetail (defect_detail_id INTEGER primary key, defect_main_id INTEGER, defect_second_id INTEGER, defect_detail_name TEXT,special_status INTEGER)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS td_QC_DefectLocation (dfm_loc_id INTEGER primary key, location_id INTEGER,  defect_main_id INTEGER)");
      //console.log("CREATE DEFECT");
      await this.db.execute("CREATE TABLE IF NOT EXISTS th_QC_Questionare (questionare_id INTEGER primary key, questionare_name TEXT, total_score NUMERIC, pass_score NUMERIC, pass_modify_score NUMERIC)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS td_QC_QuestionareVersion (version_key_id INTEGER primary key, questionare_id INTEGER, q_id INTEGER)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS td_QC_QuestionareDetail (qn_detail_id INTEGER primary key, defect_group_id INTEGER, dfg_total_score NUMERIC, version_key_id INTEGER)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS td_QC_QuestionareDefect (qn_defect_id INTEGER primary key,qn_detail_id INTEGER , defect_main_id INTEGER, defect_second_id INTEGER,defect_detail_id INTEGER)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS td_QC_QuestionarePoint (qn_point_id INTEGER primary key, qn_defect_id INTEGER, criteria_id INTEGER ,point NUMERIC)");
      //console.log("CREATE QUESTIONARE");
      await this.db.execute("CREATE TABLE IF NOT EXISTS QC2_th_FunctionTemplte (temp_fn_id INTEGER primary key, temp_fn_name TEXT)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS QC2_td_FunctionRevision (fn_revision_id INTEGER primary key, temp_fn_id INTEGER)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS QC2_td_FunctionTitle (fn_title_id INTEGER primary key, temp_fn_id INTEGER ,fn_revision_id INTEGER,fn_title_name TEXT)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS QC2_td_FunctionSubTitle (fn_sub_title_id INTEGER primary key, fn_title_id INTEGER ,defect_main_id INTEGER,defect_second_id INTEGER,defect_detail_id INTEGER,show_detail_desc INTEGER)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS QC2_td_FunctionDetail (fn_detial_id INTEGER primary key, temp_fn_id INTEGER, defect_main_id INTEGER, main_index INTEGER, fn_revision_id INTEGER)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS QC2_td_FunctionSubDetail (fn_sub_detial_id INTEGER primary key, fn_detial_id INTEGER, defect_second_id INTEGER, second_index TEXT , order_index INTEGER)");
      //console.log("CREATE FUNCTION DOC");
      await this.db.execute("CREATE TABLE IF NOT EXISTS th_QC_PJReqDoc (req_doc_id INTEGER  primary key AUTOINCREMENT, request_dt_id INTEGER , pre_req_id INTEGER , unit_id INTEGER  ,unit_code TEXT ,version_key_id INTEGER, total_check_score NUMERIC ,image_url TEXT, image_path TEXT,created_id INTEGER,q_num INTEGER ,criteria_id INTEGER)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS td_QC_PJReqDocDFS (req_dfs_id INTEGER primary key AUTOINCREMENT, pre_reqimg_id INTEGER, request_dt_id INTEGER , defect_second_id INTEGER  ,dfs_image_path TEXT ,dfs_image_url TEXT , is_loaded INTEGER ,created_id INTEGER) ");
      await this.db.execute("CREATE TABLE IF NOT EXISTS td_QC_PJReqDocDFD (req_dfd_id INTEGER primary key AUTOINCREMENT, req_ansdt_id INTEGER, request_dt_id INTEGER , qn_point_id INTEGER ,is_answer TEXT, created_id INTEGER,created_date TEXT)");
      //console.log("CREATE REQUEST SAVE");
      await this.db.execute("CREATE TABLE IF NOT EXISTS th_QC_PJReqAudit (req_audit_id INTEGER  primary key AUTOINCREMENT,request_dt_id INTEGER , pre_req_id INTEGER , project_id INTEGER, unit_id INTEGER  ,unit_code TEXT ,version_key_id INTEGER,fn_revision_id INTEGER,  criteria_id INTEGER ,model_id INTEGER ,LR TEXT ,image_url TEXT, image_path TEXT,total_check_score NUMERIC ,function_result INT ,function_desc TEXT,created_id INTEGER ,q_num INTEGER ,request_dt_docstatus TEXT, checked_by TEXT , checked_sign_desc TEXT ,checked_sign_image TEXT ,checked_sign_url TEXT)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS td_QC_PJReqAuditDFS (req_dfs_id INTEGER primary key AUTOINCREMENT, ad_second_id INTEGER, request_dt_id INTEGER , defect_second_id INTEGER  ,check_status TEXT ,created_id INTEGER)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS td_QC_PJReqAuditDFD (req_dfd_id INTEGER primary key AUTOINCREMENT, ad_detail_id INTEGER, request_dt_id INTEGER , defect_main_id INTEGER, defect_second_id INTEGER, defect_detail_id INTEGER, qn_point_id INTEGER, plan_id INTEGER, location_id INTEGER, dfd_image_path TEXT,dfd_image_url TEXT,  important_img TEXT, x NUMERIC, y NUMERIC, pin_status INTEGER, pin_num INTEGER, defect_desc TEXT, upd_img INTEGER , is_loaded INTEGER, created_id INTEGER,created_date TEXT  ,q_num INTEGER )");
      //console.log("CREATE AUDIT SAVE");
      await this.db.execute("CREATE TABLE IF NOT EXISTS td_QC_PJReqFunctionTitle (req_fn_title_id INTEGER primary key AUTOINCREMENT, fn_title_id INTEGER , request_dt_id INTEGER, defect_main_id INTEGER, defect_second_id INTEGER, created_id INTEGER ,created_date TEXT)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS td_QC_PJReqFunctionSubTitle (req_fn_subtitle_id INTEGER primary key AUTOINCREMENT, fn_title_id INTEGER,fn_sub_title_id INTEGER,  request_dt_id INTEGER, defect_main_id INTEGER,defect_second_id INTEGER, defect_detail_id INTEGER, defect_detail_desc TEXT, created_id INTEGER ,created_date TEXT)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS td_QC_PJReqFunctionDetail (req_fn_detial_id INTEGER primary key AUTOINCREMENT, fn_detial_id INTEGER, request_dt_id INTEGER, defect_main_id INTEGER, defect_main_result INTEGER, defect_main_modify TEXT,defect_main_desc TEXT,created_id INTEGER ,created_date TEXT)");
      await this.db.execute("CREATE TABLE IF NOT EXISTS td_QC_PJReqFunctionSubDetail (req_fn_sub_detial_id INTEGER primary key AUTOINCREMENT, fn_sub_detial_id INTEGER, request_dt_id INTEGER, defect_second_id INTEGER, defect_second_result INTEGER, defect_second_modify TEXT, defect_second_desc TEXT,created_id INTEGER ,created_date TEXT)");
      //console.log("END CREATE DB");
    
    
    return true;
  }
  //----- app version ---//
  async getAppVersion(){    
    if(this.db == undefined){await this.openDb();}
    var sql = "select version_id from tm_QC_Version order by version_id desc limit 1;";
    const result = await this.db.query(sql);  
    this.appVersion.set(result.values || []); 
    return  this.appVersion; 
  }
  async delAppVersion(){    
    if(this.db == undefined){await this.openDb();} 
    await this.db.execute("DELETE FROM tm_QC_Version");
  }
  async insertAppVersion(version_id:any){    
    var query = "INSERT INTO tm_QC_Version (version_id) VALUES ";
    query += "("+version_id+");"
    await this.db.execute(query);
  }
  //----- defect master ---//
  async cleanDataMaster(){

    if(this.db == undefined){await this.openDb();}     
    await this.db.execute("DELETE FROM th_QC_DefectMain");
    await this.db.execute("DELETE FROM td_QC_DefectSecondary");
    await this.db.execute("DELETE FROM td_QC_DefectDetail");

    await this.db.execute("DELETE FROM th_QC_Location");
    await this.db.execute("DELETE FROM td_QC_DefectLocation");
    await this.db.execute("DELETE FROM th_QC_QWork"); 

    await this.db.execute("DELETE FROM QC2_td_FunctionRevision");
    await this.db.execute("DELETE FROM QC2_th_FunctionTemplte");
    await this.db.execute("DELETE FROM QC2_td_FunctionTitle");
    await this.db.execute("DELETE FROM QC2_td_FunctionSubTitle");
    await this.db.execute("DELETE FROM QC2_td_FunctionDetail");
    await this.db.execute("DELETE FROM QC2_td_FunctionSubDetail");

    await this.db.execute("DELETE FROM th_QC_Questionare");
    await this.db.execute("DELETE FROM td_QC_QuestionareVersion");
    await this.db.execute("DELETE FROM td_QC_QuestionareDetail");
    await this.db.execute("DELETE FROM td_QC_QuestionareDefect"); 
    await this.db.execute("DELETE FROM td_QC_QuestionarePoint"); 
    await this.db.execute("DELETE FROM td_QC_QuestionarePoint"); 

    //console.log("CLEAN DATA MASTER"); 
    return true;
  }  
  async insertDefectMaster(defects: any){

    var defect_main_id= "";
    var defect_second_id= ""; 

    await defects.reduce((promiseChain: Promise<any>, item: { dfm_id: string; dfm_n: any;df_t: any;df_w: any; 
      dfs_id: string;dfs_n: string; dfd_id: string; dfd_n: string; sp: string; }) => {
        return promiseChain.then(() => new Promise((resolve) => {

          this.insertDefectDetail(item, resolve);

          if(defect_second_id == "" || defect_second_id != item.dfs_id){
            this.insertDefectSecond(item, resolve);
            defect_second_id = item.dfs_id;

            if(defect_main_id == "" || defect_main_id != item.dfm_id){
               this.insertDefectMain(item, resolve);
               defect_main_id = item.dfm_id;
            }
          }
        }));
    }, Promise.resolve()); 
  }
  async insertDefectDetail(defect: { dfm_id: any; dfs_id: any; dfd_id: any; dfd_n: any; sp: any; }, _callback:any){
    var query = "INSERT INTO td_QC_DefectDetail (defect_main_id, defect_second_id, defect_detail_id, defect_detail_name ,special_status) VALUES ";
    query += "("+defect.dfm_id+","+defect.dfs_id+","+defect.dfd_id+",'"+this.stringUtil.replaceSpicalSymbol(defect.dfd_n)+"','"+defect.sp+"');"; 
    await this.db.execute(query).then(()=>_callback());
  }
  async insertDefectSecond(defect: { dfm_id: any; dfs_id: any; dfs_n: any; dfd_id: any; dfd_n: any; sp: any; }, _callback:any){
    var query = "INSERT INTO td_QC_DefectSecondary (defect_main_id, defect_second_id, defect_second_name) VALUES ";
    query += "("+defect.dfm_id+","+defect.dfs_id+",'"+this.stringUtil.replaceSpicalSymbol(defect.dfs_n)+"');"
    await this.db.execute(query).then(()=>_callback());
  }
  async insertDefectMain(defect: { dfm_id: any;dfm_n: any;df_t: any;df_w: any; dfs_id: any; dfs_n: any; dfd_id: any; dfd_n: any; sp: any; }, _callback:any){
    var query = "INSERT INTO th_QC_DefectMain (defect_main_id, defect_main_name, defect_type, defect_work) VALUES ";
    query += "("+defect.dfm_id+",'"+ this.stringUtil.replaceSpicalSymbol(defect.dfm_n) +"','"+defect.df_t+"','"+defect.df_w+"');";
    await this.db.execute(query).then(()=>_callback());
  }
  //----- location ---//
  async insertLocationMaster(locations: any ){
    var query = "INSERT INTO th_QC_Location  (location_id, location_name)  VALUES ";
    var count =0;
    
    for(let i= 0;i< locations.length; i++ ){ 
      query += "("+locations[i].location_id+",'"+ this.stringUtil.replaceSpicalSymbol(locations[i].location_name) +"')";

      if(i==locations.length-1){ 
        query += ";";
      }
      else{          
        query += ",";
      } 
      count = count+1;
    }
    await this.db.execute(query);  
  } 
  //----- defect location ---//  
  async insertDefectLocationMaster(locations: any ){
    var query = "INSERT INTO td_QC_DefectLocation  (dfm_loc_id,location_id,defect_main_id)  VALUES ";
    var count =0;
    
    for(let i= 0;i< locations.length; i++ ){  
      query += "("+locations[i].dfm_loc_id +","+locations[i].location_id+","+locations[i].defect_main_id +")";

      if(i==locations.length-1){ 
        query += ";";
      }
      else{          
        query += ",";
      } 
      count = count+1;
    }
    await this.db.execute(query);  
  } 
  //----- qwork ---//
  async insertQWorkMaster(locations: any ){
    var query = "INSERT INTO th_QC_QWork (q_id,q_name)  VALUES ";
    var count =0;
    
    for(let i= 0;i< locations.length; i++ ){  
      query += "("+locations[i].q_id +",'"+ this.stringUtil.replaceSpicalSymbol(locations[i].q_name) +"')";

      if(i==locations.length-1){ 
        query += ";";
      }
      else{          
        query += ",";
      } 
      count = count+1;
    }
    await this.db.execute(query);  
  } 
  //----- questionare ---//
  async insertQuestionareMaster(results: any ){
    var query = "INSERT INTO th_QC_Questionare  (questionare_id, questionare_name,total_score,pass_score,pass_modify_score)  VALUES ";    
    var count =0;
    
    for(let i= 0;i< results.length; i++ ){        
      query += "("+results[i].questionare_id +",'"+ this.stringUtil.replaceSpicalSymbol(results[i].questionare_name) +"',"+results[i].total_score+","+results[i].pass_score+","+results[i].pass_modify_score+")";
      if(i==results.length-1){ 
        query += ";";
      }
      else{          
        query += ",";
      } 
      count = count+1;
    }
    await this.db.execute(query);  
  } 
  //----- questionare version ---//
  async insertQuestionareVersionMaster(results: any ){
    var query = "INSERT INTO td_QC_QuestionareVersion  (version_key_id,questionare_id,q_id) VALUES ";    
    var count =0;
    
    for(let i= 0;i< results.length; i++ ){         
       query += "("+results[i].version_key_id +","+results[i].questionare_id+","+results[i].q_id+")";
      if(i==results.length-1){ 
        query += ";";
      }
      else{          
        query += ",";
      } 
      count = count+1;
    }
    await this.db.execute(query);  
  } 

  async getQuestionareVersion(){
    if(this.db == undefined){await this.openDb();}
    var sql = "select distinct q.questionare_id , v.version_key_id from th_QC_Questionare q INNER JOIN td_Qc_QuestionareVersion v ON q.questionare_id= v.questionare_id where 1=1 ";
    const result = await this.db.query(sql);      
    return result.values || []; 
  }
  //-----questionare detail ---//
  async insertQuestionareDetailMaster(results: any ){
    var query = "INSERT INTO  td_QC_QuestionareDetail  (qn_detail_id, defect_group_id,dfg_total_score,version_key_id) VALUES ";
    var count =0;
    
    for(let i= 0;i< results.length; i++ ){         
       query +="("+results[i].qn_detail_id +","+results[i].defect_group_id+","+results[i].dfg_total_score+","+results[i].version_key_id+")";
      if(i==results.length-1){ 
        query += ";";
      }
      else{          
        query += ",";
      } 
      count = count+1;
    }
    await this.db.execute(query);  
  } 

  //----- questionare defect  ---// 
  async insertQuestionareDefectMaster(results: any, iRound:number, maxRows:number){
    var query = "INSERT INTO td_QC_QuestionareDefect (qn_defect_id, qn_detail_id,defect_main_id,defect_second_id,defect_detail_id) VALUES ";
    var count =0;
    // console.log(" insertQuestionarePointMaster >> " , iRound)
    if(iRound>0) {
      iRound = iRound+ Math.ceil(iRound/maxRows);
    }
    // console.log(" insertQuestionarePointMaster >>> " , iRound)
    for(let i= iRound;i< results.length; i++ ){ 
      query += "("+results[i].qn_defect_id +","+results[i].qn_detail_id+","+results[i].defect_main_id+","+results[i].defect_second_id+","+results[i].defect_detail_id+")";
      if(count == maxRows){
        query += ";";
        break;
      }
      else{
        if(i==results.length-1){ 
          query += ";";
        }
        else{          
          query += ",";
        }
      }
      count = count+1;
    }
    await this.db.execute(query);  
  } 
 
  //----- questionare point  ---//
  async insertQuestionarePointMaster(results: any, iRound:number,maxRows:number){
    var query = "INSERT INTO td_QC_QuestionarePoint (qn_point_id,qn_defect_id,criteria_id,point) VALUES ";
    var count =0;
    // console.log(" insertQuestionarePointMaster >> " , iRound)
    if(iRound>0) {
      iRound = iRound+ Math.ceil(iRound/maxRows);
    }
    // console.log(" insertQuestionarePointMaster >>> " , iRound)
    for(let i= iRound;i< results.length; i++ ){

      query += "("+results[i].p +","+results[i].d+","+results[i].c+","+results[i].i+")";

      if(count == maxRows){
        query += ";";
        break;
      }
      else{
        if(i==results.length-1){ 
          query += ";";
        }
        else{          
          query += ",";
        }
      }
      count = count+1;
    }
    await this.db.execute(query);  
  } 
 
  //----- User Project ---//
  async delUserProject(user_id:string){
    var query = "DELETE FROM td_QC_UserProject"; 
    await this.db.execute(query); 
  }

  async insertUserProjectMaster(results:any){ 
    await results.reduce((promiseChain: Promise<any>, item:any, index:number) => {
        return promiseChain.then(() => new Promise((resolve) => { 
          this.insertUserProject(index, item, resolve);  
        }));
    }, Promise.resolve()); 
  }
  async insertUserProject(index:number,item:{User_id:any;PJ_Id:any},_callback:any ){
    var query = "INSERT INTO td_QC_UserProject (user_project_id, user_id,project_id) VALUES ( ? ,? ,?)"; 
    await this.db.run(query,[index,item.User_id,item.PJ_Id]).then(()=>_callback());; 
  }

  //----- User ---//
  async delUser(user_id:string){
    var query = "DELETE FROM th_QC_User"; 
    await this.db.execute(query); 
  }
  async insertUser(item:any,userRole:any ){
    //console.log('insertUser user_id :'+item.User_id+ "user_code:" +item.User_Code); 
    var query = "INSERT INTO th_QC_User (user_id, user_code,user_status) VALUES (? ,? ,?)"; 
    await this.db.run(query,[item.User_id,item.User_Code,userRole]);
  }
  async getUser(){
    if(this.db == undefined){await this.openDb();}
    var sql = "select user_id, user_code,user_status from th_QC_User LIMIT 1";
    const result = await this.db.query(sql);      
    return result.values || []; 
  }
  //----- project ---//
  async delProject(){
    var query = "DELETE FROM tm_QC_project "; 
    await this.db.execute(query); 
  }
  async insertProjectMaster(results:any){ 
    await results.reduce((promiseChain: Promise<any>, item:any) => {
        return promiseChain.then(() => new Promise((resolve) => { 
          this.insertProject(item, resolve); 
        }));
    }, Promise.resolve()); 
  }
  async insertProject(item:{PJ_Id:any;PJ_Code:any,PJ_Name:any;},_callback:any ){
    var query = "INSERT INTO tm_QC_project (project_id, project_code ,project_name) VALUES (? ,? ,?)"; 
    await this.db.run(query,[item.PJ_Id,item.PJ_Code,this.stringUtil.replaceSpicalSymbol(item.PJ_Name)]).then(()=>_callback());
  }
  //------ model picture ---//
  async delModelPicture(models:any){
    var listPlanId = [];
    for(const model of models) { 
      listPlanId.push(model.plan_id);
    }
    var query = " DELETE FROM td_QC_ModelPic WHERE plan_id IN ("+listPlanId.join(",")+ ")"; 
    await this.db.execute(query); 
  }
  async insertModelPictureMaster(results:any){ 
    await results.reduce((promiseChain: Promise<any>, item:any) => {
        return promiseChain.then(() => new Promise((resolve) => { 
          this.insertModelPicture(item, resolve); 
        }));
    }, Promise.resolve()); 
  }
  async insertModelPicture(item:{plan_id:any; project_id:any;  model_id:any;  model_code:any;  LR:any; floor:any; floor_index:any; model_img_url:any;},_callback:any ){
    var query = "INSERT INTO td_QC_ModelPic (plan_id, project_id, model_id, model_code, LR, floor, floor_index, model_img_url ,model_img_path , is_loaded) "
                 +" VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"; 
    await this.db.run(query,[item.plan_id,item.project_id, item.model_id, item.model_code, item.LR,item.floor,item.floor_index, item.model_img_url,'',2 ]).then(()=>_callback());
  }
  async updateModelPicturePath(is_loaded:number,model_img_path:string,plan_id:number){
    var query = " UPDATE td_QC_ModelPic SET is_loaded = ? ,model_img_path =? WHERE plan_id =?  "
    return await this.db.run(query,[is_loaded, model_img_path ,plan_id]);
  }
  //------ audit -----//
  async getPjDocHeader(user_id:string){
    if(this.db == undefined){await this.openDb();}
    var sql = " select dc.req_doc_id, dc.request_dt_id, dc.unit_id,dc.unit_code, q.q_id , q.q_name ,dc.image_url,dc.image_path ,dc.total_check_score ,qn.pass_modify_score ,dc.q_num "+
              " from th_QC_PJReqDoc  dc"+
              " inner join td_QC_QuestionareVersion qv"+
              " ON qv.version_key_id = dc.version_key_id"+
              " inner join th_QC_QWork  q"+
              " ON qv.q_id = q.q_id"+
              " INNER JOIN th_QC_Questionare qn ON qn.questionare_id = qv.questionare_id"+
              " WHERE dc.created_id = ?"+
              " order by dc.unit_code";
    const result = await this.db.query(sql,[user_id]);      
    return result.values || []; 
  }
  async getQcAuditHeader(user_id:string){
    if(this.db == undefined){await this.openDb();}
    var sql = " select dc.req_audit_id, dc.request_dt_id,dc.unit_id,dc.unit_code, q.q_id , q.q_name ,dc.image_url,dc.image_path ,dc.total_check_score ,qn.pass_modify_score ,dc.q_num ,"+
                 " dc.fn_revision_id ,dc.function_result ,dc.function_desc ,dc.request_dt_docstatus"+
                 " ,dc.checked_by ,dc.checked_sign_desc ,dc.checked_sign_image ,dc.checked_sign_url"+
                 " from th_QC_PJReqAudit dc"+
                 " inner join td_QC_QuestionareVersion qv"+
                 " ON qv.version_key_id = dc.version_key_id"+
                 " inner join th_QC_QWork  q"+
                 " ON qv.q_id = q.q_id"+
                 " INNER JOIN th_QC_Questionare qn ON qn.questionare_id = qv.questionare_id "+
                 " WHERE dc.created_id = ?"+
                 " order by dc.unit_code";
    const result = await this.db.query(sql,[user_id]);    
    return result.values || []; 
  }

  async getQcAuditDetilImage(audits:any){
    if(this.db == undefined){await this.openDb();}
    const sql = "SELECT dfd_image_path,dfd_image_url FROM th_QC_PJReqAudit pd "
     +" INNER JOIN td_QC_PJReqAuditDFD pds ON pd.request_dt_id=pds.request_dt_id "
     +" AND pd.created_id = pds.created_id WHERE pd.req_audit_id IN("+audits.join(",")+")   "
            
    const result = await this.db.query(sql);    
    return result.values || []; 
  }
  async deleteAuditByUserCode(results:any,user_code:string){
    var listReqDetailId = [];
    for(const item of results) { 
      listReqDetailId.push(item.request_dt_id);
    }

    var queryDH =" DELETE FROM th_QC_PJReqAudit    WHERE request_dt_id IN("+listReqDetailId.join(",")+")  AND created_id = ?";
    var queryDS =" DELETE FROM td_QC_PJReqAuditDFS WHERE request_dt_id IN("+listReqDetailId.join(",")+")  AND created_id = ?";
    var queryDS =" DELETE FROM td_QC_PJReqAuditDFD WHERE request_dt_id IN("+listReqDetailId.join(",")+")  AND created_id = ?";
    
    await this.db.run(queryDH,[user_code]);
    await this.db.run(queryDS,[user_code]);
    await this.db.run(queryDS,[user_code]); 
  }

  async deleteAuditById(arrSel:any){ 
    const query1 = "DELETE FROM td_QC_PJReqAuditDFD WHERE request_dt_id IN (SELECT request_dt_id FROM th_QC_PJReqAudit WHERE req_audit_id IN("+arrSel.join(",")+") )"  
    await this.db.execute(query1);
    
    const query2 = "DELETE FROM td_QC_PJReqAuditDFS WHERE request_dt_id IN (SELECT request_dt_id FROM th_QC_PJReqAudit WHERE req_audit_id IN("+arrSel.join(",")+") )"
    await this.db.execute(query2);

    const query3 = "DELETE FROM td_QC_PJReqFunctionSubTitle WHERE request_dt_id IN (SELECT request_dt_id FROM th_QC_PJReqAudit WHERE req_audit_id IN("+arrSel.join(",")+") )"
    await this.db.execute(query3);

    const query4 = "DELETE FROM td_QC_PJReqFunctionSubDetail WHERE request_dt_id IN (SELECT request_dt_id FROM th_QC_PJReqAudit WHERE req_audit_id IN("+arrSel.join(",")+") )"
    await this.db.execute(query4);

    const query5 = "DELETE FROM td_QC_PJReqFunctionDetail WHERE request_dt_id IN (SELECT request_dt_id FROM th_QC_PJReqAudit WHERE req_audit_id IN("+arrSel.join(",")+") )"
    await this.db.execute(query5);

    const query6 = "DELETE FROM th_QC_PJReqAudit WHERE req_audit_id IN("+arrSel.join(",")+") "
    await this.db.execute(query6);   
  }

  async insertAuditMaster(results:any,user_code:string){ 
    await results.reduce((promiseChain: Promise<any>, item:any) => {
        return promiseChain.then(() => new Promise((resolve) => { 
          this.insertAudit(item,user_code, resolve); 
        }));
    }, Promise.resolve()); 
  }
  async insertAudit(item:{request_dt_id:any; pre_req_id:any; unit_id:any; unit_code:any; model_id:any; LR:any; version_key_id:any; fn_revision_id:any; criteria_id:any; total_check_score:any; function_result:any; function_desc:any; q_num:any; request_dt_docstatus:any; },user_code:string,_callback:any ){
    var query = "INSERT INTO th_QC_PJReqAudit (request_dt_id,pre_req_id,unit_id,unit_code,model_id,LR,version_key_id,fn_revision_id,criteria_id,total_check_score,function_result,function_desc,created_id,q_num,request_dt_docstatus)  "
              +" VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)"; 
    await this.db.run(query,[item.request_dt_id,item.pre_req_id,item.unit_id,item.unit_code,item.model_id,item.LR,item.version_key_id,item.fn_revision_id,item.criteria_id,item.total_check_score,item.function_result,item.function_desc,user_code,item.q_num,item.request_dt_docstatus]).then(()=>_callback());
  }

  async insertAuditDFSMaster(results:any,user_code:string){ 
    await results.reduce((promiseChain: Promise<any>, item:any) => {
        return promiseChain.then(() => new Promise((resolve) => { 
          this.insertAuditDFS(item,user_code, resolve); 
        }));
    }, Promise.resolve()); 
  }
  async insertAuditDFS(item:{ad_second_id:any; request_dt_id:any; defect_second_id:any; check_status:any;},user_code:string,_callback:any ){
    var query = "INSERT INTO td_QC_PJReqAuditDFS (ad_second_id,request_dt_id,defect_second_id,check_status,created_id)  "
              +" VALUES (?,?,?,?,?)"; 
    await this.db.run(query,[item.ad_second_id,item.request_dt_id,item.defect_second_id,item.check_status,user_code]).then(()=>_callback());
  }

  async insertAuditDFDMaster(results:any,user_code:string){ 
    await results.reduce((promiseChain: Promise<any>, item:any) => {
        return promiseChain.then(() => new Promise((resolve) => { 
          this.insertAuditDFD(item,user_code, resolve); 
        }));
    }, Promise.resolve()); 
  }
  async insertAuditDFD(item:{ad_detail_id:any; request_dt_id:any; defect_main_id:any; defect_second_id:any; defect_detail_id:any; qn_point_id:any; plan_id:any; location_id:any; dfd_image_url:any; important_img:any; x:any; y:any; pin_status:any; pin_num:any; defect_desc:any; q_num:any; },user_code:string,_callback:any ){
    var query = "INSERT INTO td_QC_PJReqAuditDFD (ad_detail_id,request_dt_id,defect_main_id,defect_second_id,defect_detail_id,qn_point_id,plan_id,location_id,dfd_image_path,dfd_image_url,important_img,x,y,pin_status,pin_num,defect_desc,upd_img,is_loaded,created_id,created_date,q_num) "
              +" VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)"; 
    await this.db.run(query,[item.ad_detail_id,item.request_dt_id,item.defect_main_id,item.defect_second_id,item.defect_detail_id,item.qn_point_id,item.plan_id,item.location_id,'',item.dfd_image_url,item.important_img,item.x,item.y,item.pin_status,item.pin_num,this.stringUtil.replaceSpicalSymbol(item.defect_desc),2,2,user_code, this.stringUtil.getNowDate(),item.q_num]).then(()=>_callback());
  }

  async updateAuditDFDImagePath(is_loaded:number,dfd_image_path:string,req_dfd_id:number,user_code:string){
    var query = " UPDATE td_QC_PJReqAuditDFD SET is_loaded = ? ,dfd_image_path =? WHERE ad_detail_id =?  AND created_id =? "
    return await this.db.run(query,[is_loaded, dfd_image_path ,req_dfd_id,user_code]);
  }

  async updatelocalPlanImg(){
    var query1  =" UPDATE th_QC_PJReqAudit "+
    " SET image_url = (SELECT m.model_img_url FROM td_QC_ModelPic m WHERE th_QC_PJReqAudit.model_id = m.model_id AND  th_QC_PJReqAudit.LR = m.LR ORDER BY m.model_id )"+
    " ,image_path= (SELECT m.model_img_path FROM td_QC_ModelPic m  WHERE th_QC_PJReqAudit.model_id = m.model_id AND  th_QC_PJReqAudit.LR = m.LR ORDER BY m.model_id ) "+
    " WHERE (th_QC_PJReqAudit.image_path IS NULL OR  th_QC_PJReqAudit.image_path = '') ";

    var query2  =   "UPDATE th_QC_PJReqDoc "+
    "SET image_url = (SELECT m.dfs_image_url FROM td_QC_PJReqDocDFS m WHERE th_QC_PJReqDoc.request_dt_id = m.request_dt_id  AND   (m.dfs_image_url IS NOT NULL OR  m.dfs_image_url != '') ORDER BY req_dfs_id ) "+
    ",image_path= (SELECT m.dfs_image_path FROM td_QC_PJReqDocDFS m  WHERE th_QC_PJReqDoc.request_dt_id = m.request_dt_id   AND   (m.dfs_image_url IS NOT NULL OR  m.dfs_image_url != '') ORDER BY req_dfs_id ) " +
    "WHERE (th_QC_PJReqDoc.image_url IS NULL OR  th_QC_PJReqDoc.image_url = '') ";

    this.db.execute(query2);
    return await this.db.execute(query1);
  }

  async getPlan(request_dt_id:number){ 
    if(this.db == undefined){await this.openDb();}
    var sql = " select m.plan_id,m.project_id,m.model_id,m.model_code,m.LR,m.floor,m.floor_index,m.model_img_path,m.model_img_url "+
        ", checked_by ,checked_sign_desc , checked_sign_image, checked_sign_url " +
        " from td_QC_ModelPic m "+
        " inner join th_QC_PJReqAudit a ON a.model_id = m.model_id AND a.LR= m.LR " +
        " where m.is_loaded = 1  AND  a.request_dt_id= ?" +
        " ORDER BY m.floor_index ASC";
    const result = await this.db.query(sql,[request_dt_id]);      
    return result.values || []; 
  }
  
  async getDefectList(request_dt_id:number, plan_id:any, user_code:any) {
      if(this.db == undefined){await this.openDb();}
      var query = "select nd.* , dm.defect_main_name,ds.defect_second_name, dd.defect_detail_name ,dd.special_status, qp.point, qp.qn_point_id "+
      " FROM td_QC_PJReqAuditDFD nd "+
      " INNER JOIN th_QC_defectMain dm ON dm.defect_main_id = nd.defect_main_id "+
      " LEFT JOIN td_QC_DefectSecondary ds ON ds.defect_second_id = nd.defect_second_id "+
      " LEFT JOIN td_QC_DefectDetail dd ON dd.defect_detail_id = nd.defect_detail_id  " +
      " LEFT JOIN td_QC_QuestionarePoint qp ON qp.qn_point_id = nd.qn_point_id  " +
      " WHERE request_dt_id = ? "+
      " AND nd.created_id = ? ";
       
      if(!this.stringUtil.isEmpty(plan_id)){
        query += " AND plan_id =" +plan_id;
      } 
      query +=" ORDER BY nd.pin_num "; 
      const result = await this.db.query(query,[request_dt_id,user_code]);      
      return result.values || [];
  }

  async getHeadReqAudit(request_dt_id:number, user_code:any) {
    if(this.db == undefined){await this.openDb();}
    var query = "select * from th_QC_PJReqAudit WHERE request_dt_id =? AND created_id = ?  " ;   
    const result = await this.db.query(query,[request_dt_id,user_code]);      
    return result.values || [];
  }

  async getDefectSeondUnCheck(request_dt_id:number, user_code:any) {
    if(this.db == undefined){await this.openDb();}
    var query =
    " SELECT distinct  qt.defect_group_id, qt.dfg_total_score "+
    " FROM td_QC_PJReqAuditDFS  ad  "+
    " INNER JOIN  th_QC_PJReqAudit  ah ON ad.request_dt_id = ah.request_dt_id AND ah.created_id = ad.created_id  "+
    " INNER JOIN td_QC_QuestionareDefect qd  ON qd.defect_second_id = ad.defect_second_id  "+
    " INNER JOIN td_QC_QuestionareDetail qt  ON qt.version_key_id = ah.version_key_id  AND qt.qn_detail_id = qd.qn_detail_id "+
    " WHERE ad.check_status = 'N'  AND ad.request_dt_id = ? AND ad.created_id = ? order by defect_group_id  ";
    const result = await this.db.query(query,[request_dt_id,user_code]);      
    return result.values || [];
  }
  async getDefectPoint(request_dt_id:number, user_code:any)  {
    if(this.db == undefined){await this.openDb();}
    var query =   " SELECT  ad.request_dt_id, ad.defect_detail_id , qt.defect_group_id, qt.dfg_total_score,  ad.qn_point_id ,qp.point , ad.pin_status , dd.special_status ,qn.pass_modify_score ,ad.ad_detail_id "+
    ",ah.q_num , ad.q_num as q_num_detail  " +
    " from td_QC_PJReqAuditDFD  ad "+
    " INNER JOIN  th_QC_PJReqAudit  ah ON ad.request_dt_id = ah.request_dt_id AND ah.created_id = ad.created_id  "+
    " INNER JOIN td_QC_QuestionarePoint qp "+
    " ON qp.qn_point_id = ad.qn_point_id "+
    " INNER JOIN td_QC_QuestionareDefect qd "+
    " ON qd.qn_defect_id = qp.qn_defect_id "+
    " INNER JOIN td_QC_QuestionareDetail qt "+
    " ON qt.qn_detail_id = qd.qn_detail_id "+
    " INNER JOIN td_QC_DefectDetail dd "+
    " ON dd.defect_detail_id = qd.defect_detail_id "+
    " INNER JOIN td_QC_QuestionareVersion qv ON qv.version_key_id = qt.version_key_id "+
    " INNER JOIN th_QC_Questionare qn ON qn.questionare_id= qv.questionare_id "+
    " where ad.pin_status != 4 "+
    " AND ad.request_dt_id = ?" +
    " AND ad.created_id = ?" +
    " order by defect_group_id,pin_status ";

    const result = await this.db.query(query,[request_dt_id,user_code]);      
    return result.values || [];
  }

  async getDefectServ(req_dfd_id:number ,user_code:any) {
    if(this.db == undefined){await this.openDb();}
    var query =  " select  req_dfd_id,ad_detail_id,request_dt_id,defect_main_id,defect_second_id,defect_detail_id,qn_point_id "+
    " ,dfd_image_url,important_img,x,y,pin_status,pin_num,defect_desc,upd_img ,plan_id,location_id,dfd_image_path "+
    " ,q_num "+
    " from td_QC_PJReqAuditDFD WHERE req_dfd_id = ? AND created_id=? ";

    const result = await this.db.query(query,[req_dfd_id,user_code]);      
    return result.values || []; 
  }

  async updAuditHead (request_dt_id:number, user_code:any, score:any){
    if(this.db == undefined){await this.openDb();}
    var query = " UPDATE th_QC_PJReqAudit SET total_check_score =?  WHERE request_dt_id = ? AND created_id = ?";
    return await this.db.run(query,[score, request_dt_id ,user_code]);
  }

  async getDefectMain(request_dt_id:number, user_code:any) { 
    if(this.db == undefined){await this.openDb();}
    var query =  "SELECT   distinct dm.defect_main_id, dm.defect_main_name "+
                  "FROM th_QC_PJReqAudit ah "+
                  "INNER JOIN td_QC_QuestionareVersion qv "+
                  "ON qv.version_key_id= ah.version_key_id "+
                  "INNER JOIN td_QC_QuestionareDetail qd "+
                  "ON qd.version_key_id = qv.version_key_id "+
                  "INNER JOIN  td_QC_QuestionareDefect qf "+
                  "ON qf.qn_detail_id = qd.qn_detail_id "+
                  "INNER JOIN th_QC_DefectMain dm "+
                  "ON dm.defect_main_id = qf.defect_main_id "+ 
                  "WHERE ah.request_dt_id = ? AND ah.created_id = ? "+
                  "order by dm.defect_main_name ";
  
    const result = await this.db.query(query,[request_dt_id ,user_code]);      
    return result.values || []; 
  }

  async getDefectSecond(dfm_id:any,request_dt_id:number,user_code:any) {   
    if(this.db == undefined){await this.openDb();}
    var query = "select distinct ds.defect_second_id, ds.defect_main_id , ds.defect_second_name  "+
        "FROM th_QC_PJReqAudit ah "+
        "INNER JOIN td_QC_QuestionareVersion qv "+
        "ON qv.version_key_id= ah.version_key_id "+
        "INNER JOIN td_QC_QuestionareDetail qd "+
        "ON qd.version_key_id = qv.version_key_id "+
        "INNER JOIN  td_QC_QuestionareDefect qf "+
        "ON qf.qn_detail_id = qd.qn_detail_id "+
        "INNER JOIN td_QC_DefectSecondary ds  "+
        "ON ds.defect_second_id = qf.defect_second_id "+
        "AND ds.defect_main_id= ? " +
        "WHERE ah.request_dt_id = ?  AND ah.created_id = ? "+
        " order by ds.defect_second_name ";
      
    const result = await this.db.query(query,[dfm_id, request_dt_id ,user_code]);      
    return result.values || []; 
  }

  async getDefectDetail(dfs_id:any, request_dt_id:number, user_code:any) {  
      if(this.db == undefined){await this.openDb();}
      var query = "select qf.qn_detail_id ,dd.defect_detail_id, dd.defect_main_id ,dd.defect_detail_name,dd.special_status   "+
            "FROM th_QC_PJReqAudit ah "+
            "INNER JOIN td_QC_QuestionareVersion qv "+
            "ON qv.version_key_id= ah.version_key_id "+
            "INNER JOIN td_QC_QuestionareDetail qd "+
            "ON qd.version_key_id = qv.version_key_id "+
            "INNER JOIN  td_QC_QuestionareDefect qf "+
            "ON qf.qn_detail_id = qd.qn_detail_id "+
            "INNER JOIN td_QC_DefectDetail dd  "+
            "ON dd.defect_detail_id = qf.defect_detail_id "+
            "AND dd.defect_second_id= ? " +
            "WHERE ah.request_dt_id = ? AND ah.created_id = ? ";

    const result = await this.db.query(query,[dfs_id, request_dt_id ,user_code]);      
    return result.values || []; 
  }
 
  async getLocation (dfm_id:any) {
    if(this.db == undefined){await this.openDb();}
    var query = "select l.location_id ,l.location_name from td_QC_DefectLocation ld "+
    " inner join th_QC_Location l on (ld.location_id = l.location_id) "+
    " where ld.defect_main_id = ? order by location_name ";
  
    const result = await this.db.query(query,[dfm_id]);      
    return result.values || [];  
  }
 
  async getPinNum (req_dfd_id:any,user_code:any) {
    if(this.db == undefined){await this.openDb();}
    var query = "select pin_num from td_QC_PJReqAuditDFD d WHERE req_dfd_id = ? AND created_id=?  ";
  
    const result = await this.db.query(query,[req_dfd_id, user_code]);      
    return result.values || [];  
  }

  async getMaxPinNum (request_dt_id:any,user_code:any) {
    if(this.db == undefined){await this.openDb();}
    var query = "select ifnull(max(pin_num), 0) + 1 AS pin_num from td_QC_PJReqAuditDFD WHERE request_dt_id = ? AND created_id= ?  ";
  
    const result = await this.db.query(query,[request_dt_id, user_code]);      
    return result.values || [];  
  }

  async getDefectDetailPoint (dfd_sel:any,request_dt_id:any,user_code:any) {
    if(this.db == undefined){await this.openDb();}
    if(!this.stringUtil.isEmpty(dfd_sel) && dfd_sel!="0"){
      var query = "select qp.qn_point_id , qp.point from th_QC_PJReqAudit ad "+
          " INNER JOIN  td_QC_QuestionareDetail qv ON qv.version_key_id= ad.version_key_id"+
          " INNER JOIN  td_QC_QuestionareDefect qf ON qf.qn_detail_id= qv.qn_detail_id AND qf.defect_detail_id= ? "+
          " INNER JOIN  td_QC_QuestionarePoint qp ON qf.qn_defect_id = qp.qn_defect_id AND qp.criteria_id = ad.criteria_id "+
          " WHERE ad.request_dt_id = ? AND ad.created_id=?  ";
    
      const result = await this.db.query(query,[dfd_sel,request_dt_id, user_code]);      
      return result.values || [];  
    }
    else{
      return [];  
    }
  }

  async updPJReqAuditDFD (def:any, qn_point_id:number, lat:number, lng:number, req_dfd_id:number){
    if(this.db == undefined){await this.openDb();}
    var query   = " UPDATE td_QC_PJReqAuditDFD SET "+
           " defect_main_id =?,defect_second_id =?, defect_detail_id=?, qn_point_id=? ,location_id=? ,"+
           "  pin_status =? ,defect_desc=? ,created_date=? "+
           "  WHERE req_dfd_id = ? ";

    return await this.db.run(query,[def.dfmSel, def.dfsSel, def.dfdSel, qn_point_id, def.locationSel,
                                  def.statusSel, this.stringUtil.replaceSpicalSymbol(def.defectDesc), 
                                  this.stringUtil.getNowDate(), req_dfd_id ]);
  } 
 
  async addPJReqAuditDFD (def:any, qn_point_id:any,lat:any,lng:any, user_code:any,request_dt_id:any,plan_id:any,pin_num:any,q_num:any){
    if(this.db == undefined){await this.openDb();}
    var query   =  " INSERT INTO td_QC_PJReqAuditDFD " +
             "( ad_detail_id,  request_dt_id ,defect_main_id , defect_second_id , defect_detail_id ,"+
             " qn_point_id , plan_id , location_id , dfd_image_path ,dfd_image_url ,  important_img , x , y , pin_status, "+
             " pin_num , defect_desc , upd_img  , is_loaded , created_id ,created_date,q_num )"+
             " values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) RETURNING req_dfd_id;";  

    return await this.db.run(query,['',request_dt_id, def.dfmSel, def.dfsSel, def.dfdSel,
                                  qn_point_id, plan_id, def.locationSel,'', '','', lat, lng, def.statusSel,
                                  pin_num, def.defectDesc, '', '', user_code,this.stringUtil.getNowDate(),q_num]);

  }
  
  async updImgDef(req_dfd_id:any, fullPath:any, localPath:any){ 
    if(this.db == undefined){await this.openDb();}
    var query = " update td_QC_PJReqAuditDFD set upd_img = 1 "+     
                " ,dfd_image_url = ? "+
                " ,dfd_image_path = ? "+
                " WHERE req_dfd_id = ? ";

   return await this.db.run(query,[fullPath,localPath,req_dfd_id]);    
  } 

  async getDfsCheck (request_dt_id:any,user_code:any) {
    if(this.db == undefined){await this.openDb();} 
    var query = " SELECT DISTINCT  dm.defect_main_name,ds.defect_second_id ,ds.defect_second_name, ads.check_status "+
        " FROM th_QC_PJReqAudit ad " +
        " INNER JOIN td_QC_QuestionareDetail qd  ON qd.version_key_id = ad.version_key_id  "+
        " INNER JOIN td_QC_QuestionareDefect qdf  ON qdf.qn_detail_id = qd.qn_detail_id " +
        " LEFT JOIN td_QC_PJReqAuditDFS ads "+
        " ON  ads.defect_second_id = qdf.defect_second_id "+
        " AND ads.request_dt_id    =  ad.request_dt_id "+
        " AND ads.created_id       =  ad.created_id "+
        " INNER JOIN th_QC_defectMain dm "+
        " ON dm.defect_main_id = qdf.defect_main_id "+
        " INNER JOIN td_QC_DefectSecondary ds "+
        " ON ds.defect_second_id = qdf.defect_second_id "+
        " WHERE ad.request_dt_id = ?  AND ad.created_id = ?"+
        " ORDER BY defect_main_name , defect_second_name ";
  
    const result = await this.db.query(query,[request_dt_id, user_code]);      
    return result.values || [];   
  }
  async delPJReqAuditDFS(request_dt_id:any,user_code:any){
    var query = " DELETE FROM td_QC_PJReqAuditDFS WHERE request_dt_id = ? AND created_id = ?";  
    return await this.db.run(query,[request_dt_id,user_code]);    
  }

  async insertPJReqAuditDFS(request_dt_id:any,user_code:any,dfsUnChecList:any){
    var query = "INSERT INTO td_QC_PJReqAuditDFS (request_dt_id  , defect_second_id ,check_status  ,created_id ) "+
                " VALUES ( ? , ? , ? , ? );"  
    for(var item of dfsUnChecList){
      await this.db.query(query,[request_dt_id, item ,'N',user_code]); 
    }     
    return [];
  }

  async delPjSign(request_dt_id:any, user_code:any){
    var query = " UPDATE th_QC_PJReqAudit SET checked_by= '' , checked_sign_desc='', checked_sign_image ='' WHERE request_dt_id = ? AND created_id = ?";  
    return await this.db.run(query,[request_dt_id,user_code]);  
  }

  async upPjSign(request_dt_id: any, user_code: any, checked_by: any, checked_sign_desc: any, local_path: any,image_url:any){
    var query = "UPDATE th_QC_PJReqAudit SET checked_by= ? , checked_sign_desc=? ,"+
                " checked_sign_image =? ,checked_sign_url =? WHERE request_dt_id = ? AND created_id = ?";   
    return await this.db.run(query,[checked_by,checked_sign_desc,local_path,image_url,request_dt_id,user_code]);  
  }

  async getSpecialImage(request_dt_id:any, user_code:any){
     if(this.db == undefined){await this.openDb();} 
      var query = " SELECT req_dfd_id, "+
           " CASE important_img  "+
           " WHEN NULL THEN false "+
           " WHEN 1 THEN true "+
           " ELSE false "+
         "END  as important_img "+
         ",dfd_image_path, dfd_image_url ," +
        "defect_desc FROM td_QC_PJReqAuditDFD WHERE request_dt_id = ? AND created_id =? " ;
  
    const result = await this.db.query(query,[request_dt_id, user_code]);      
    return result.values || [];   
  }

  async clearSpecialImg(request_dt_id:any, user_code:any){
    var query = " UPDATE td_QC_PJReqAuditDFD SET important_img = '' "+
                " WHERE request_dt_id=? AND created_id=? ";  
    return await this.db.run(query,[request_dt_id,user_code]);  
  }

  async updSpecialImg(arrSel:any){
    var query = " UPDATE td_QC_PJReqAuditDFD SET important_img = 1 "+
                " WHERE req_dfd_id IN ("+arrSel.join(",")+") ";   
    await this.db.execute(query); 
  }
  
  async updDefectDescMaster(results:any){ 
    await results.reduce((promiseChain: Promise<any>, item:any) => {
        return promiseChain.then(() => new Promise((resolve) => { 
          this.updDefectDesc(item, resolve); 
        }));
    }, Promise.resolve()); 
  }

  async updDefectDesc(item:{defect_desc:any; req_dfd_id:any;},_callback:any ){
    var query = " UPDATE td_QC_PJReqAuditDFD SET defect_desc = ? WHERE  req_dfd_id= ?"; 
    await this.db.run(query,[this.stringUtil.replaceSpicalSymbol(item.defect_desc),item.req_dfd_id]).then(()=>_callback());
  }

  async checkImpSel(request_dt_id:any) {
    var query = " select  count(*) as icount "+
    " from td_QC_PJReqAuditDFD where request_dt_id= ? " +
    " and (important_img = 'Y' OR important_img = 1) "; 
    const result = await this.db.query(query, [request_dt_id]);      
    return result.values || [];
  } 

  async getAuditSecondByID(request_dt_id:any,user_code:any){
    var query = " SELECT req_dfs_id,  ad_second_id, request_dt_id, defect_second_id ,check_status "+
    " FROM  td_QC_PJReqAuditDFS "+
    " WHERE request_dt_id = ?  AND created_id =? ";
    const result = await this.db.query(query, [request_dt_id,user_code]);      
    return result.values || [];
  }

  async getAuditDetailByID(request_dt_id:any,user_code:any){
    var query = " SELECT d.req_dfd_id, d.ad_detail_id , d.request_dt_id , d.defect_main_id , d.defect_second_id, d.defect_detail_id ,"+
    " d.qn_point_id, d.plan_id , d.location_id , d.dfd_image_path , d.dfd_image_url ,  d.important_img , d.upd_img, "+
    " d.x , d.y , d.pin_status , d.pin_num , d.defect_desc,a.unit_id,a.version_key_id   "+
    " FROM  td_QC_PJReqAuditDFD d "+
    " INNER JOIN th_QC_PJReqAudit a ON a.request_dt_id = d.request_dt_id AND a.created_id = d.created_id "+
    " WHERE d.request_dt_id = ? AND d.created_id =? "; 
    const result = await this.db.query(query, [request_dt_id,user_code]);      
    return result.values || [];
  }

  async delAuditDetail(req_dfd_id:any){
    var query = "delete from td_QC_PJReqAuditDFD where req_dfd_id = ? "; 
    return await this.db.run(query,[req_dfd_id]);
  }

   async getDocVer(request_dt_id:any,user_code:any){
    var query = " SELECT d.req_dfd_id, d.ad_detail_id , d.request_dt_id , d.defect_main_id , d.defect_second_id, d.defect_detail_id ,"+
    " d.qn_point_id, d.plan_id , d.location_id , d.dfd_image_path , d.dfd_image_url ,  d.important_img , d.upd_img, "+
    " d.x , d.y , d.pin_status , d.pin_num , d.defect_desc,a.unit_id,a.version_key_id   "+
    " FROM  td_QC_PJReqAuditDFD d "+
    " INNER JOIN th_QC_PJReqAudit a ON a.request_dt_id = d.request_dt_id AND a.created_id = d.created_id "+
    " WHERE d.request_dt_id = ? AND d.created_id =? "; 
    const result = await this.db.query(query, [request_dt_id,user_code]);      
    return result.values || [];
  }

  async getMissQuestionare(){
    var query = " select distinct version_key_id from th_QC_PJReqAudit "+
              " where version_key_id not in(select distinct version_key_id from td_QC_QuestionareDetail)"+
              " order by version_key_id ";
    const result = await this.db.query(query);      
    return result.values || [];
  }

}
