import { AfterViewInit, ChangeDetectorRef, Component, OnInit,NgZone} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, NavController,IonPopover,IonItem,IonList  } from '@ionic/angular/standalone';
import { StringUtil } from '../utils/string.util';
import { FileUtil } from '../utils/file.util';
import { ActivatedRoute } from '@angular/router'; 

import 'src/assets/literallycanvas/js/literallycanvas-core';
import 'src/assets/jscolor/jscolor' 

declare const LC: any;

declare global {
  interface Window {
    myAngularApp: any; // interface with javasript function 
  } 
}

@Component({
  selector: 'app-draw',
  templateUrl: './draw.page.html',
  styleUrls: ['./draw.page.scss'], 
  imports: [IonContent, CommonModule, FormsModule,IonPopover,IonItem,IonList ]
})
export class DrawPage implements OnInit,AfterViewInit { 
  def:any
  background:any
  canvas:any
  ctx:any
  sketch:any
  sketch_style:any
  centerX:any
  centerY:any
  radius:any
  // Creating a tmp canvas
  tmp_canvas:any
  tmp_ctx:any
  mouse:any = {x: 0, y: 0};
  start_mouse:any = {x: 0, y: 0};
  last_mouse:any = {x: 0, y: 0};
  sprayIntervalID:any
  // Pencil Points
  ppts:any = []; 
  // current tool
  tool:any = 'brush';
  pageParam:any  
  userProfile:any
  lc: any 
  toolColor:any = "#FF0000"  
  penSize:number =5;
  constructor(private stringUtil:StringUtil
    ,private fileUtil: FileUtil
    ,private navCtrl: NavController
    ,private cdr: ChangeDetectorRef 
    ,private route: ActivatedRoute 
    ,private ngZone: NgZone   
    ){

    this.route.queryParams.subscribe(params => {
      this.pageParam = params;
    }); 

    window.myAngularApp = window.myAngularApp || {}; 
    window.myAngularApp.selectedTextColor = this.selectedTextColor.bind(this);

  }

  ngOnInit() {   
    (window as any).angularComponentRef = { component: this, zone: this.ngZone, setTextColor: (event:any) => this.selectedTextColor(event)};  
  }  
  ngAfterViewInit(): void { 
    this.startPaint(); 
  } 
  startPaint(){ 
    var img = new Image(); 
    var that = this; 
    var screenHeight = window.innerHeight; 
    img.onload = function(){ 

      //console.log("screenHeight >> ",screenHeight);
      //console.log("img.width >>",img.width);

      var sc = 1; 
      if(img.height > screenHeight){
        sc=  (screenHeight/1.2) / img.height;
      } 
      //console.log("sc >>",sc);
      var backgroundShape = LC.createShape('Image', {x: 0, y: 0, scale:sc ,image: img});
      that.lc = LC.init(document.getElementById('paint'),{backgroundShapes: [backgroundShape]}); //,imageSize: {width: img.width*sc, height: img.height*sc}}
      that.lc.setColor('secondary',  'rgba(0, 0, 0, 0)'); 
      that.lc.setColor('primary', '#FF0000');

      that.cdr.detectChanges();
    }  
    const editImg =  sessionStorage.getItem('editImg'); 
    if(editImg!=undefined && editImg.length>0)
      img.src = editImg;

  }//end startPaint
  selectedTextColor(colorSelected :any){
    if(colorSelected!=undefined){
      const color = '#' + colorSelected.toString();
      this.toolColor  = color;
      this.lc.setColor('primary', color);
    } 
  } 
  undo(){
    var action;
    if (!this.lc.undoStack.length) {
      return;
    }
    action = this.lc.undoStack.pop();
    action.undo();
    this.lc.redoStack.push(action);
    this.lc.trigger('undo', {
      action: action
    });
    return this.lc.trigger('drawingChange', {});
  }
  redo(){    
    var action;
    if (!this.lc.redoStack.length) {
      return;
    }
    action = this.lc.redoStack.pop();
    this.lc.undoStack.push(action);
    action["do"]();
    this.lc.trigger('redo', {
      action: action
    });
    return this.lc.trigger('drawingChange', {});
  }
  trash(){ 
    this.startPaint();
  }
  setPenSize(size:number) { 
    var btnStrokeWidths = document.getElementById("tool-size");
    btnStrokeWidths!.innerText = 'No.'+size; 
    
    this.penSize = (size*5);
    this.lc.trigger('setStrokeWidth', this.penSize);  
  }
  selectTool(tool:string){
    //clear  
    document.getElementById("tool-text")!.style.color = 'white';
    document.getElementById("tool-ellipse")!.style.color = 'white';
    document.getElementById("tool-rectangle")!.style.color = 'white';
    document.getElementById("tool-line")!.style.color = 'white';
    document.getElementById("tool-brush")!.style.color = 'white';
    document.getElementById("tool-eraser")!.style.color = 'white';
    document.getElementById("tool-select")!.style.color = 'white';

    //active
    document.getElementById("tool-"+tool)!.style.color = 'yellow';

    switch(tool){
        case 'text':
            this.lc.setTool(new LC.tools.Text(this.lc));
            break;
        case 'ellipse':
            this.lc.setTool(new LC.tools.Ellipse(this.lc));
            break;
        case 'rectangle':
            this.lc.setTool(new LC.tools.Rectangle(this.lc));
            break;
        case 'line':
            var arrow = new LC.tools.Line(this.lc);
            arrow.hasEndArrow = true;
            this.lc.setTool(arrow);
            break;
        case 'brush':
            this.lc.setTool(new LC.tools.Pencil(this.lc));
            break;
        case 'eraser':
            this.lc.setTool(new LC.tools.Eraser(this.lc));
            break;
        case 'select':
            this.lc.setTool(new LC.tools.SelectShape(this.lc));
            break;
        default:
            break;
    }
    this.lc.trigger('setStrokeWidth', this.penSize);
  }
  saveImage() {  
    const editImg = (this.lc.getImage()).toDataURL(); 
    sessionStorage.setItem('editImg',  editImg); 
    this.closeEditImage(true); 
  };
  closeEditImage(isSave:boolean){
    if(!isSave){
      sessionStorage.setItem('editImg', ""); 
    }
    
    sessionStorage.setItem('backFromPage',  'draw');         
    this.navCtrl.back();  
  } 
} 
