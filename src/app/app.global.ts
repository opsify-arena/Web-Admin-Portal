import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class AppGlobals {
    readonly baseAppUrl: string = "http://localhost:4000";
    readonly localAppUrl: string = "http://localhost:5000";
    // readonly localAppUrl        : string    =  "http://192.168.1.149:7081/";
    readonly isLocalApp: boolean = true
    readonly url: string = this.isLocalApp ? this.localAppUrl : this.baseAppUrl;
    readonly version: string = "6.3.3"
    // readonly branchTempId: string = "4"     //|| BRANCH STAFF DETAILS TEMPLATE
    // readonly centerVTempId: string = "14 "    //|| INPUT CENTER VISIT TEMPLATE
    // readonly loanTempId: string = "9"     //Y|| INPUT LOAN FILE TEMPLATE
    // readonly acmGradeTempId: string = "17"    //|| ACM GRADING TEMPLATE
    // readonly edoGradeTempId: string = "19"    //|| EDO GRADING TEMPLATE
    // readonly branchIndTempId: string = "20"    //|| BRANCH INDICATOR TEMPLATE
    // readonly bhGradingTempId: string = "18"    //|| BH GRADING TEMPLATE
    // readonly branchCompTempId: string = "21"    //|| BRANCH AUDIT COMPLIANCE
    // readonly branchGradeTempId: string = "22"    //|| BRANCH SCORE GRADING
    // readonly branchteamGradeTmp: string = "24"    //|| BRANCH SCORE GRADING
    // readonly rbhGradingTempId: string = "18"    //|| RBH SCORE GRADING
    // readonly avgFile: string = "9999"  //|| AVERAGE FILE
}   
// =======