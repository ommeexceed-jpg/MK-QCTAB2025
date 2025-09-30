import { Filesystem, Directory, Encoding } from '@capacitor/filesystem'; 
import { Injectable } from "@angular/core"; 
import { Capacitor } from '@capacitor/core';
import { retry } from 'rxjs';
@Injectable({
  providedIn: 'root'
})

export class FileUtil {
  [x: string]: any;

  async getLocalImgDir(folderName: string){ 
      const result = await Filesystem.getUri({
        directory: Directory.Data,
        path: folderName, // Or just 'myFile.txt' if directly in Data
      }).finally(); 

      return result.uri;
  }
 
  async getImageDimensions(imagePath: string, _callback:any) {
      const img = new Image();

      img.onload
      img.onload = function() {
        const width = (this as HTMLImageElement).width
        const height = (this as HTMLImageElement).height;
        //console.log(`Image dimensions for ${imagePath}: ${width}x${height}`);
        _callback(width,height);
      };
      img.src = imagePath;
  }
  async createDirectory(folderName: string): Promise<void> {
      try {
        // Attempt to get information about the folder
        await Filesystem.stat({
          path: folderName,
          directory: Directory.Data, // Or other appropriate directory
        });
        //console.log(`Folder '${folderName}' already exists.`);
      } catch (e: any) {
        // If stat() throws an error, it means the file/folder doesn't exist
        if (e.message.includes('No such file or directory')) {
          //console.log(`Folder '${folderName}' does not exist. Creating now...`);
          try {
            await Filesystem.mkdir({
              path: folderName,
              directory: Directory.Data, // Or other appropriate directory
              recursive: true, // Create parent directories if they don't exist
            });
            //console.log(`Folder '${folderName}' created successfully.`);
          } catch (mkdirError) {
            console.error(`Error creating folder '${folderName}':`, mkdirError);
          }
        } else {
          console.error(`Error checking folder '${folderName}':`, e);
        }
      }
  }
  
  async downloadImage(imageUrl: string, fileName: string) {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const base64Data = await this.convertBlobToBase64(blob) as string;

      await Filesystem.writeFile({
        path: fileName,
        data: base64Data,
        directory: Directory.Data, // Or Directory.Data, Directory.Cache, etc.
        recursive: true // Creates directories if they don't exist
      });

      //console.log(fileName+ ' >>Image downloaded successfully! ');
      return true;
    } catch (error) {
      console.error(fileName+ ' >>Error downloading image:', error);
      return false;
    }
  } 

  async readImage(localPath:string) {
    try {
      const contents = await Filesystem.readFile({
        path: localPath,
        directory: Directory.Data, 
      }); 
      return contents.data;
    } catch (error) {
      console.error('Error readImage:', error);
      return undefined;
    }    
  }

  async writeImage(dataURI: string, fileName: string) {
    try {   
      await Filesystem.writeFile({
        path: fileName,
        data: dataURI,
        directory: Directory.Data,  
        recursive: true  
      });

      //console.log(fileName+ ' >>Image writeImage successfully! ');
      return true;
    } catch (error) {
      console.error(fileName+ ' >>Error writeImage image:', JSON.stringify(error));
      return false;
    }
  } 
  // Helper function to convert Blob to Base64
  convertBlobToBase64 = (blob: Blob) => new Promise((resolve, reject) => {
    const reader = new FileReader;
    reader.onerror = reject;
    reader.onload = () => {
      resolve(reader.result);
    };
    reader.readAsDataURL(blob);
  });

  async dataURItoBlob(dataURI:any) {
  // convert base64 to raw binary data held in a string
    var byteString = atob(dataURI.split(',')[1]);

    // separate out the mime component
    var mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];

    // write the bytes of the string to an ArrayBuffer
    var arrayBuffer = new ArrayBuffer(byteString.length);
    var _ia = new Uint8Array(arrayBuffer);
    for (var i = 0; i < byteString.length; i++) {
        _ia[i] = byteString.charCodeAt(i);
    }

    var dataView = new DataView(arrayBuffer);
    var blob = new Blob([dataView], { type: mimeString });
    return blob;
  }

  openImage = async (imagePath:string) => {
    return Capacitor.convertFileSrc(imagePath); 
  };

  async deleteImage(fileName:string) {
    try {
      await Filesystem.deleteFile({
        path: fileName,  
        directory: Directory.Data,
      });
      //console.log(fileName+'File deleted successfully!');
    } catch (error) {
      console.error(fileName+'Error deleting file:', error);
    }
  }

  getFileName(targetPath:any){ 
    return targetPath.split("/").pop().replace(' ','');
  }

  async getBlobTransfer(fileUrl:string){
    const fileResult = await this.readImage(fileUrl);   
    const byteCharacters = atob(fileResult!.toString());
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i); 
    }
    const byteArray = new Uint8Array(byteNumbers); 
    return new Blob([byteArray], { type: 'application/octet-stream' });  
  }
}