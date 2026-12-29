// 調整値はここにまとめる
export const VERSION='2026-12-29a';
export const CFG={
  round:180,                       // 1回の長さ（秒）
  cast:{min:5,max:19,fly:.75,flyK:.55,charge:1.15,show:1.6}, // 飛ぶ距離（m）、ためる時間（秒）、表示する距離の倍率
  swing:{                          // ふって なげる（回転は 度/秒、加速度は m/s²）
    on:110,min:130,max:560,        // これ以上で「ふった」、最弱、最強
    accOn:6,accMin:7,accMax:26,
    backOnly:230,backWait:.5,      // うしろに ふっただけで止まったときの保険
    peakWait:.16,cool:.7},
  wait:{min:1.8,max:4.6,again:[1.2,2.6]},
  hook:{window:1.9,early:.3,grace:.35}, // 合わせられる時間。早すぎ・おそすぎも少し許す
  fight:{
    gain:.8,maxReel:4.2,           // 1回転で巻ける長さ、これより速く回しても同じ
    tire:.12,tireMax:1.9,          // いきものは あばれるたびに つかれて、巻きやすくなる
    calm:[2.0,3.6],warn:.55,run:[1.2,2.2],runOut:1.25,
    tBase:.17,tReel:.15,tRun:.40,tRunPull:.22,tRunReel:.30,
    up:5,down:4.5,red:.86,yellow:.62,strain:1.9,relax:.75,land:1.7,far:20},
  key:2.3,                         // キーで巻く速さ（回転/秒）
  nushi:{need:3,dist:.55,p:.2,add:.14},
  newBias:2.6,                     // まだ釣っていないいきものの出やすさ
};
