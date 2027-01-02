(() => {
  const section = document.querySelector('#upi-case');
  const canvas = section.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const audio = section.querySelector('audio');
  const title = section.querySelector('[data-shot]');
  const line = section.querySelector('[data-line]');
  const status = section.querySelector('#case-progress');
  const root = '../assets/upi-case/';
  const pictures = {};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let language = 'en';
  let frame = 0;

  // The silhouettes follow the supplied drawings in their original pixel coordinates.
  const poses = {
    street: {
      outline:[[244,286],[250,271],[283,238],[254,210],[251,191],[275,146],[287,128],[349,103],[400,77],[422,71],[453,76],[514,104],[586,131],[605,153],[660,203],[693,233],[700,250],[689,270],[666,291],[645,301],[637,326],[640,351],[630,375],[646,391],[651,411],[647,434],[627,456],[608,464],[581,464],[552,493],[503,520],[497,540],[556,556],[581,576],[621,663],[601,679],[618,731],[625,807],[622,838],[612,859],[590,872],[575,870],[569,861],[555,862],[560,826],[552,786],[541,782],[548,925],[566,1022],[582,1053],[584,1080],[566,1095],[535,1099],[502,1092],[482,1080],[476,1035],[435,877],[424,1017],[416,1038],[419,1068],[400,1079],[324,1084],[292,1074],[292,1058],[308,1034],[338,1018],[332,848],[308,845],[300,852],[284,853],[270,846],[259,827],[259,807],[272,764],[279,721],[300,666],[286,648],[323,582],[345,551],[396,531],[364,521],[326,498],[301,470],[291,438],[274,428],[262,406],[261,386],[270,365],[283,358],[274,325],[274,298]],
      mouth:[417,469,48], eye:[418,378,91], hand:[589,822,35]
    }
  };
  function surface(w,h) {
    const c = document.createElement('canvas'); c.width=w; c.height=h; return c;
  }
  function cutActor(image, pose) {
    const actor = surface(image.width,image.height);
    const pen = actor.getContext('2d');
    const path = new Path2D();
    pose.outline.forEach(([x,y],i) => i ? path.lineTo(x,y) : path.moveTo(x,y)); path.closePath();
    pen.clip(path); pen.drawImage(image,0,0);
    const room = surface(image.width,image.height);
    const bg = room.getContext('2d');
    // A continuous wall and floor made from the empty right edge of the room.
    bg.drawImage(image,715,0,145,image.height,0,0,image.width,image.height);
    const raised = surface(image.width,image.height);
    const body=raised.getContext('2d');
    body.drawImage(actor,0,0);
    body.globalCompositeOperation='destination-out';
    body.fillStyle='black';
    body.fill(armPath([[551,698],[603,671],[620,705],[634,803],[631,886],[549,886],[549,809],[557,800],[552,780],[548,756]]));
    return {actor,raised,room};
  }
  const stage = section.querySelector('#case-stage');
  const board = stage.querySelector('.case-notes');
  const teacher = stage.querySelector('.class-teacher');
  const part = name => teacher.querySelector('#upi-' + name);
  const legs = [part('leg-a'), part('leg-b')];
  const bakeryFaces = [[404,302,50,24], [946,307,44,27]];
  const streetFace = [418,466,64,38];

  // Blend a neighbouring patch of cheek over the painted open smile once at load time.
  function neutralFace(image, [x,y,w,h]) {
    const patch = surface(w*2,h*2);
    const brush = patch.getContext('2d');
    brush.drawImage(image,x-w-8,y-h,6,h*2,0,0,w*2,h*2);
    brush.save();
    brush.scale(w,h);
    const feather = brush.createRadialGradient(1,1,.80,1,1,1.06);
    feather.addColorStop(0,'white'); feather.addColorStop(1,'transparent');
    brush.globalCompositeOperation='destination-in'; brush.fillStyle=feather;
    brush.fillRect(0,0,2,2); brush.restore();
    return patch;
  }

  function lips(face, patch, level, worried) {
    const [x,y,w,h] = face;
    ctx.drawImage(patch,x-w,y-h);
    ctx.save(); ctx.translate(x,y);
    const wide = w * (.58 + level*.19);
    const bend = h * (worried ? -.14 : .13);
    const opening = level*h*.82;
    ctx.beginPath();ctx.moveTo(-wide,0);
    ctx.quadraticCurveTo(0,bend-opening*.45,wide,0);
    ctx.quadraticCurveTo(0,bend+opening,-wide,0);
    ctx.fillStyle='#672f32';ctx.fill();
    ctx.strokeStyle='#743c34';ctx.lineWidth=w*.055;ctx.stroke();
    if(level>.32){
      ctx.clip();ctx.fillStyle='#fff4e6';ctx.fillRect(-wide,-opening*.35,wide*2,opening*.32);
    }
    ctx.restore();
  }

  function classroom(time, progress, level, moving) {
    const steps = Math.max(1,teacher.clientHeight);
    const distance = stage.clientWidth*.49 * 500/steps;
    const gait = classMotion.walk(legs, progress, distance, 6, false);
    teacher.style.left=(74+49*gait.position)+'%';
    const pulse=moving ? Math.sin(time*2.2) : 0;
    part('class-body').setAttribute('transform','translate(0 '+gait.bob+')');
    part('class-head').setAttribute('transform','rotate('+pulse*1.8+' 176 200)');
    part('class-point').setAttribute('transform','rotate('+pulse*5+' 144 227)');
    part('class-gesture').setAttribute('transform','rotate('+pulse*6+' 215 228)');
    classMotion.speak(part('class-mouth'),166,159,level);
  }
  const words = [
    ['Classroom · Ravi’s story','ക്ലാസ് മുറി · രവിയുടെ കഥ','A constable in Saswad loses ₹2.3 lakh in one day.','സാസ്‌വാദിലെ ഒരു പോലീസുകാരന് ഒരു ദിവസം നഷ്ടപ്പെട്ടത് 2.3 ലക്ഷം രൂപ.'],
    ['Ramesh Bakery','രമേശ് ബേക്കറി','Bread and biscuits · ₹180','ബ്രെഡും ബിസ്കറ്റും · ₹180'],
    ['UPI payment','UPI പേയ്‌മെന്റ്','Pay ₹180 to RAMESH BAKERY · UPI PIN ••••','രമേശ് ബേക്കറിക്ക് ₹180 · UPI PIN ••••'],
    ['Payment received','പണം ലഭിച്ചു','₹180 paid. Ravi takes his shopping outside.','₹180 അയച്ചു. സാധനങ്ങളുമായി രവി പുറത്തിറങ്ങി.'],
    ['Bank message · A/c •1234','ബാങ്ക് സന്ദേശം · അക്കൗണ്ട് •1234','₹18,755 debited. Balance ₹42,100. “I only paid ₹180!”','₹18,855 പോയി. ബാക്കി ₹42,100. “ഞാൻ ₹180 അല്ലേ അയച്ചത്?”'],
    ['Salary account','സാലറി അക്കൗണ്ട്','₹12,250 debited. Only ₹50 left.','₹12,250 പോയി. ബാക്കി വെറും ₹50.'],
    ['Gold loan alert','ഗോൾഡ് ലോൺ സന്ദേശം','OTP 482913 for ₹1,90,000. “I never asked for a loan.”','₹1,90,000 ഇടപാടിന്റെ OTP 482913. “ഞാൻ ലോൺ ചോദിച്ചില്ലല്ലോ.”'],
    ['Calling the bank…','ബാങ്കിലേക്ക് വിളിക്കുന്നു…','No answer. Ravi tries again.','ഫോൺ എടുക്കുന്നില്ല. രവി വീണ്ടും വിളിക്കുന്നു.'],
    ['Card alert · A/c •5678','കാർഡ് സന്ദേശം · അക്കൗണ്ട് •5678','₹14,000 attempted. The bank blocked this payment.','₹14,000 എടുക്കാൻ ശ്രമിച്ചു. ബാങ്ക് ഈ ഇടപാട് തടഞ്ഞു.'],
    ['','','What happened to Ravi?','രവിക്ക് എന്താണ് സംഭവിച്ചത്?'],
    ['','','What happened before Ravi visited the bakery?','ബേക്കറിയിൽ വരും മുൻപ് എന്താണ് സംഭവിച്ചത്?'],
    ['The earlier installation','മുൻപ് ഇൻസ്റ്റാൾ ചെയ്ത ആപ്പ്','In this reconstruction, a fake app could read Ravi’s messages and codes. The bakery payment was separate.','ഈ കഥയിൽ നേരത്തേ ഇൻസ്റ്റാൾ ചെയ്ത വ്യാജ ആപ്പാണ് രവിയുടെ സന്ദേശങ്ങളും കോഡുകളും വായിച്ചത്.'],
    ['1 · Choose your apps carefully','1 · ആപ്പ് എവിടെ നിന്നാണ്?','Use the official app store. Avoid APKs sent in messages.','ഔദ്യോഗിക ആപ്പ് സ്റ്റോർ ഉപയോഗിക്കൂ. മെസേജിൽ വരുന്ന APK ഇൻസ്റ്റാൾ ചെയ്യരുത്.'],
    ['2 · Check permissions','2 · അനുമതി പരിശോധിക്കൂ','Why would a PDF reader need your SMS or access to your screen?','PDF വായിക്കാൻ നിങ്ങളുടെ മെസേജോ സ്ക്രീനോ കാണേണ്ട കാര്യമുണ്ടോ?'],
    ['3 · Protect your phone','3 · ഫോൺ സുരക്ഷിതമാക്കൂ','Keep Play Protect on and install system updates.','Play Protect ഓണാക്കി വയ്ക്കൂ. ഫോൺ അപ്ഡേറ്റ് ചെയ്യൂ.'],
    ['4 · Contact your bank','4 · ബാങ്കിൽ വിളിക്കൂ','Disconnect the affected phone. Use another phone to call your bank and block affected accounts and cards.','ആ ഫോണിലെ ഇന്റർനെറ്റ് ഓഫ് ചെയ്യൂ. മറ്റൊരു ഫോണിൽ നിന്ന് ബാങ്കിൽ വിളിച്ച് അക്കൗണ്ടും കാർഡും ബ്ലോക്ക് ചെയ്യാൻ പറയൂ.'],
    ['5 · Report promptly','5 · ഉടൻ പരാതി നൽകൂ','Call 1930 or report at cybercrime.gov.in. You can still report later.','1930-ൽ വിളിക്കൂ. cybercrime.gov.in വഴിയും പരാതി നൽകാം. വൈകിയാലും പരാതി കൊടുക്കൂ.']
  ];
  function ease(t) {
    const x=Math.min(1,Math.max(0,t));
    return x*x*(3-2*x);
  }

  // Replace the lowered forearms only while their owners lift a prop.
  const arms={
    officer:[[467,451],[492,438],[504,484],[513,528],[510,551],[500,563],[481,561],[474,549],[480,527],[475,499]],
    seller:[[858,438],[885,449],[874,493],[873,515],[879,537],[875,558],[861,562],[845,556],[839,540],[842,514]],
    outside:[[551,690],[601,667],[615,716],[618,764],[625,811],[620,842],[608,863],[592,873],[577,871],[568,863],[555,863],[555,850],[562,827],[558,801],[554,758]]
  };
  function armPath(points) {
    const path=new Path2D();
    points.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));
    path.closePath();return path;
  }
  const masks=Object.fromEntries(Object.entries(arms).map(([key,points])=>[key,armPath(points)]));

  function handset(x,y,angle,scan) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    ctx.fillStyle='#263246';ctx.strokeStyle='#17202c';ctx.lineWidth=3;
    ctx.beginPath();ctx.roundRect(-21,-56,42,74,6);ctx.fill();ctx.stroke();
    ctx.fillStyle=scan?'#d3f3e9':'#466078';ctx.fillRect(-17,-48,34,56);
    if(scan){
      ctx.strokeStyle='#098357';ctx.lineWidth=2;ctx.strokeRect(-12,-34,24,25);
      ctx.fillStyle='#0ba470';ctx.fillRect(-12,-32+18*scan,24,2);
    }else{ctx.fillStyle='#17202c';ctx.beginPath();ctx.arc(-12,-43,4,0,Math.PI*2);ctx.fill();}
    ctx.restore();
  }

  function qrCard(x,y,angle) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    ctx.fillStyle='#fffaf0';ctx.strokeStyle='#453522';ctx.lineWidth=3;
    ctx.beginPath();ctx.roundRect(-52,-86,83,103,5);ctx.fill();ctx.stroke();
    ctx.fillStyle='#24382f';ctx.font='bold 12px sans-serif';ctx.fillText('BAKERY',-35,-70);
    for(let v=0;v<17;v++)for(let u=0;u<17;u++){
      if((u<6 && v<6)||(u>10 && v<6)||(u<6 && v>10))continue;
      if((u*17+v*7+u*v)%11<5)ctx.fillRect(-38+u*3,-61+v*3,3,3);
    }
    for(const [a,b] of [[0,0],[12,0],[0,12]]){
      const x=-38+a*3,y=-61+b*3;ctx.fillStyle='#24382f';ctx.fillRect(x,y,15,15);
      ctx.fillStyle='white';ctx.fillRect(x+3,y+3,9,9);
      ctx.fillStyle='#24382f';ctx.fillRect(x+6,y+6,3,3);
    }
    ctx.restore();
  }

  function holdingArm(shoulder,elbow,hand,thickness,prop) {
    ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
    for(const [width,color] of [[thickness+4,'#624132'],[thickness,'#f5bc90']]){
      ctx.lineWidth=width;ctx.strokeStyle=color;ctx.beginPath();
      ctx.moveTo(...shoulder);ctx.quadraticCurveTo(...elbow,...hand);ctx.stroke();
    }
    prop(...hand);
    ctx.fillStyle='#ffc99d';ctx.strokeStyle='#865438';ctx.lineWidth=1.7;
    ctx.beginPath();ctx.ellipse(hand[0]+4,hand[1],thickness*.32,thickness*.48,-.55,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.restore();
  }
  function bakeryBag(x,y,scale,swing) {
    ctx.save();
    ctx.translate(x,y);ctx.rotate(swing);ctx.scale(scale,scale);
    ctx.lineJoin='round';ctx.lineCap='round';
    // The folded handle hangs from the officer's fingers.
    ctx.strokeStyle='#76502d';ctx.lineWidth=5;
    ctx.beginPath();ctx.moveTo(-32,59);ctx.quadraticCurveTo(-21,20,0,0);
    ctx.quadraticCurveTo(12,17,26,59);ctx.stroke();
    ctx.save();ctx.translate(-16,55);ctx.rotate(-.26);
    ctx.fillStyle='#ecaa54';ctx.strokeStyle='#88512c';ctx.lineWidth=3;
    ctx.beginPath();ctx.roundRect(-16,-42,32,64,14);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#ffe2a2';
    for(const y of [-30,-17,-4]){ctx.beginPath();ctx.moveTo(-10,y+6);ctx.lineTo(3,y);ctx.stroke();}
    ctx.restore();
    ctx.save();ctx.translate(18,52);ctx.rotate(.16);
    ctx.fillStyle='#a44132';ctx.fillRect(-18,-24,36,46);
    ctx.fillStyle='#f6da98';ctx.fillRect(-15,-20,30,5);
    ctx.beginPath();ctx.arc(0,-4,9,0,Math.PI*2);ctx.fill();
    ctx.restore();
    ctx.fillStyle='#ddac70';ctx.strokeStyle='#734d30';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(-43,48);ctx.lineTo(-20,52);ctx.lineTo(28,47);
    ctx.lineTo(39,53);ctx.lineTo(45,129);ctx.lineTo(31,136);
    ctx.lineTo(-46,133);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#b48350';ctx.beginPath();ctx.moveTo(28,49);ctx.lineTo(39,54);
    ctx.lineTo(44,128);ctx.lineTo(31,134);ctx.closePath();ctx.fill();
    ctx.fillStyle='#704628';ctx.textAlign='center';ctx.font='bold 16px sans-serif';
    ctx.fillText('BAKERY',-7,96);
    ctx.restore();
  }
  function counterAction(image,b,ml) {
    const offer=ml?4.1:2.9, paid=ml?6.15:5.45;
    const raise=ease((b-offer)/.52),scan=ease((b-offer-.38)/.65);
    const lower=1-ease((b-paid-.18)/.6);
    const seller=raise*lower,officer=scan*lower;
    const cardX=855-116*seller, cardY=541-120*seller;
    if(!raise)return;
    for(const [name,amount] of [['seller',seller],['officer',officer]]){
      if(amount===0)continue;
      ctx.save();ctx.clip(masks[name]);
      if(name==='seller')ctx.drawImage(image,805,430,28,140,837,430,51,140);
      else ctx.drawImage(image,515,430,28,140,466,430,50,140);
      ctx.restore();
    }
    if(seller>0)holdingArm([871,453],[857-22*seller,508+9*seller],[cardX,cardY],22,
      (x,y)=>qrCard(x,y,.12-.19*seller));
    if(officer>0)holdingArm([482,453],[498+16*officer,511],[496+104*officer,540-116*officer],23,
      (x,y)=>handset(x,y,.04+.2*officer,scan));
  }

  function phoneAlert(i, ml) {
    const cards = {
      2:['UPI', 'RAMESH BAKERY', '₹180', 'PIN  • • • •'],
      3:['UPI', ml?'പണം അയച്ചു':'Payment successful', '₹180', 'RAMESH BAKERY'],
      4:['HDFC Bank', ml?'അക്കൗണ്ടിൽ നിന്ന് പോയത്':'Debit alert', ml?'−₹18,855':'−₹18,755', '••1234  ·  ₹42,100'],
      5:[ml?'സാലറി അക്കൗണ്ട്':'Salary account', ml?'അക്കൗണ്ടിൽ നിന്ന് പോയത്':'Debit alert', '−₹12,250', ml?'ബാക്കി ₹50':'Balance ₹50'],
      6:['HDFC Bank', ml?'ഗോൾഡ് ലോൺ':'Gold loan', 'OTP 482913', '₹1,90,000'],
      7:[ml?'ഫോൺ':'Phone', ml?'ബാങ്കിലേക്ക് വിളിക്കുന്നു':'Calling the bank', '• • •', ml?'വീണ്ടും വിളിക്കുന്നു':'Trying again'],
      8:['Visa', ml?'ഇടപാട് തടഞ്ഞു':'Payment blocked', '₹14,000', '••5678']
    };
    const card=cards[i]; if(!card)return;
    ctx.save();
    const street = i>=4;
    if(street){
      ctx.translate(95,25);
      ctx.fillStyle='#0e1824';ctx.beginPath();ctx.roundRect(0,0,344,580,40);ctx.fill();
      const wallpaper=ctx.createLinearGradient(0,0,320,560);
      wallpaper.addColorStop(0,'#163959');wallpaper.addColorStop(1,'#476d87');
      ctx.fillStyle=wallpaper;ctx.beginPath();ctx.roundRect(8,8,328,564,33);ctx.fill();
      ctx.fillStyle='#101b27';ctx.beginPath();ctx.roundRect(124,14,96,14,8);ctx.fill();
      ctx.fillStyle='#f2f7ff';ctx.font='18px sans-serif';ctx.fillText('4G  ▰',259,44);
      ctx.textAlign='center';ctx.font='50px sans-serif';ctx.fillText('10:24',172,132);
      ctx.font='18px sans-serif';ctx.fillText(i===7?(ml?'ഫോൺ':'Phone'):(ml?'അറിയിപ്പുകൾ':'Notifications'),172,172);
      ctx.strokeStyle='#ebf3ff';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(131,552);ctx.lineTo(213,552);ctx.stroke();
      ctx.translate(22,205);ctx.textAlign='left';
    }else ctx.translate(20,canvas.height-170);
    ctx.fillStyle='#142635';ctx.beginPath();ctx.roundRect(0,0,300,153,16);ctx.fill();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(4,4,292,145,12);ctx.fill();
    for(let k=0;k<card.length;k++){
      ctx.fillStyle=k===2?'#18354a':'#486276';
      ctx.font=(k===2?'bold 32px':'19px')+' sans-serif';ctx.fillText(card[k],18,[29,60,100,132][k],265);
    }
    ctx.restore();
  }
  function draw() {
    const t=audio.currentTime, ml=language==='ml', d=upiTiming[language];
    const beats=[0,d.bakery,d.bakery+(ml?2.2:1.42),d.bakery+(ml?6:5.45),d.street,d.street+(ml?10.7:11),d.street+(ml?17.8:20.1),d.call,d.call+2,d.call+6,d.close,
      ...((ml?[41.8,87.7,102.5,110.5,120.5,135.5]:[36,79.3,91,102.4,110.8,123.8]).map(x=>d.close+x-(ml?25.95:19.75)))];
    const i=beats.reduce((found,at,n)=>t>=at?n:found,0);
    const row=words[i];title.textContent=row[ml?1:0];line.textContent=row[ml?3:2];
    const outside=t>=d.outside && t<d.close;
    const key=i===0 || i>=9?'teacher':outside?'street':'bakery';
    const inClass = key==='teacher';
    stage.hidden=!inClass; canvas.hidden=inClass;
    title.parentElement.hidden=inClass || (outside && t>=d.call+4);
    if(outside && t<d.street){
      title.textContent=ml?'ബേക്കറിക്ക് പുറത്ത്':'Outside the bakery';
      line.textContent=t<d.lift?(ml?'രവി പുറത്തേക്കിറങ്ങുന്നു.':'Ravi steps outside.'):(ml?'ഫോണിൽ വീണ്ടും സന്ദേശങ്ങൾ.':'His phone keeps buzzing.');
    }
    const motion=!reduced.matches;
    const voice=classMotion.voice(d.voice,audio,9);
    if(inClass) {
      board.firstElementChild.textContent=row[ml?1:0];
      board.firstElementChild.hidden=!row[ml?1:0];
      board.lastElementChild.textContent=row[ml?3:2];
      const travel = i===0 ? 1-(d.bakery-t)/2 : 1-(t-d.call-6)/2;
      classroom(t,motion?Math.min(1,Math.max(0,travel)):0,voice,motion);
      return;
    }
    const pic=pictures[key]; if(!pic)return;
    const {image,actor,raised,room,patches}=pic;
    const portrait=key==='street';
    const w=1120,h=630;
    if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h;}
    ctx.save();
    if(portrait) {
      // Frame Ravi on the right, leaving the alerts clear of his face.
      ctx.fillStyle='#203943';ctx.fillRect(0,0,w,h);
      const scale=h/940; ctx.translate(w-image.width*scale,0);ctx.scale(scale,scale);
      ctx.drawImage(room,0,0);
      const leave=motion && i===8 ? Math.min(1,Math.max(0,(t-d.call-4)/2)) : 0;
      const eased=leave*leave*(3-2*leave);
      ctx.translate(image.width*eased, motion ? -3*Math.abs(Math.sin(leave*Math.PI*5)) : 0);
      const lift=ease((t-d.lift-.12)/.95);
      const reading=lift*(1-ease((t-d.call-4)/1.7));
      const sway=(motion ? Math.sin(t*2.3)*.006 : 0)+.045*reading;
      ctx.translate(421,795);ctx.rotate(sway);ctx.translate(-421,-795);
      ctx.drawImage(reading>0?raised:actor,0,0);
      if(reading>0){
        // Keep the eyelids in place while both pupils turn down toward the handset.
        for(const [cx,cy,rx,ry] of [[343,374,30,35],[494,380,34,36]]){
          ctx.save();ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,2*Math.PI);ctx.clip();
          ctx.fillStyle='#fffcf3';ctx.fillRect(cx-rx,cy-ry,2*rx,2*ry);
          ctx.translate(cx+5*reading,cy+14*reading);
          ctx.fillStyle='#442c25';ctx.beginPath();ctx.ellipse(0,0,rx*.80,ry*.92,0,0,2*Math.PI);ctx.fill();
          ctx.fillStyle='#251c1c';ctx.beginPath();ctx.ellipse(1,-2,rx*.58,ry*.67,0,0,2*Math.PI);ctx.fill();
          ctx.fillStyle='white';ctx.beginPath();ctx.arc(-7,-12,6,0,2*Math.PI);ctx.fill();ctx.restore();
        }
        const wrist=[592-94*reading,831-235*reading];
        holdingArm([581,694],[619,766-reading*40],wrist,41,
          (x,y)=>{ctx.save();ctx.translate(x,y);ctx.scale(1.65,1.65);handset(0,0,-.21,0);ctx.restore();});

      }
      bakeryBag(282,829,1.35,motion ? .04*Math.sin(t*2.4)+.12*Math.sin(leave*Math.PI*5) : 0);
      lips(streetFace,patches[0],i>=7?0:voice,true);
    } else {
      ctx.scale(w/image.width,h/image.height);
      ctx.drawImage(image,0,0);
      const b=t-d.bakery;
      const shop=ml?(b<2.1 || b>=4.15 && b<5.95):(b<1.35 || b>=2.9 && b<5.3);
      bakeryFaces.forEach((face,index)=>{
        const speaking=shop===(index===1);
        const [x,y]=face;
        ctx.save();
        // A slight nod at the neck follows the active voice. Clip inside the
        // hairline so the shoulders and shop background stay steady.
        const tilt=motion && speaking ? Math.sin(t*3)*voice*.012 : 0;
        ctx.translate(x,y+54);ctx.rotate(tilt);ctx.translate(-x,-y-54);
        ctx.beginPath();ctx.ellipse(x,y-43,91,85,0,0,2*Math.PI);ctx.clip();
        ctx.drawImage(image,0,0);
        lips(face,patches[index],speaking?voice:0,false);
        ctx.restore();
      });
      bakeryBag(291,552,1,motion ? .036*Math.sin(b*2.4) : 0);
      counterAction(image,b,ml);
    }
    ctx.restore();
    if(!(outside && (t<d.street || t>=d.call+4)) && (i!==2 || t>=d.bakery+(ml?5.7:4.75)))phoneAlert(i,ml);
  }
  function animate(){draw();if(!audio.paused && !audio.ended)frame=requestAnimationFrame(animate);}
  for(const key of ['bakery','street']){
    const image=new Image();image.onload=()=>{pictures[key]={image,patches:(key==='bakery'?bakeryFaces:[streetFace]).map(face=>neutralFace(image,face)),...(poses[key]?cutActor(image,poses[key]):{})};draw();};image.src=root+key+'.jpg';
  }
  section.querySelectorAll('[data-case]').forEach(button=>button.onclick=()=>{
    language=button.dataset.case;
    section.querySelectorAll('[data-case]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    section.querySelector('figure').lang=language;
    audio.src=root+language+'.mp3';audio.hidden=false;
    status.textContent=language==='ml'?'കഥ കേട്ട ശേഷം ക്വിസിലേക്ക് പോകാം.':'Watch the full story to unlock the quiz.';
    audio.play().catch(()=>{status.textContent=language==='ml'?'തുടരാൻ പ്ലേ അമർത്തൂ.':'Press Play to start the story.';});
  });
  audio.onplaying=()=>{cancelAnimationFrame(frame);animate();};
  audio.onpause=()=>{cancelAnimationFrame(frame);draw();};audio.onseeked=draw;
  new MutationObserver(()=>{if(section.hidden)audio.pause();}).observe(section,{attributes:true,attributeFilter:['hidden']});
  window.addEventListener('pagehide',()=>audio.pause());
  draw();
})();
