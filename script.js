
(() => {
"use strict";
const $ = (s, root=document) => root.querySelector(s);
const intro=$("#introScreen"), story=$("#storyScreen"), ending=$("#endingScreen");
const dialog=$("#dialogueArea"), choicesEl=$("#choiceArea");
const state={scene:0,choices:{},history:[],ending:null,flags:{mikaResponse:"",samTrust:0,privacy:0,publicExposure:0,evidence:false,familyAwareness:0,consent:""},sound:false,audio:null,oscillators:[],gain:null,advanceTimer:null,seen:new Set()};
const cast=[
 {name:"Mika",role:"21 · MULTIMEDIA STUDENT",face:"👩🏻",cls:"mika"},
 {name:"Sam",role:"23 · COUSIN",face:"🧑🏽",cls:"sam"},
 {name:"Tita Lorna",role:"48 · AUNT",face:"👩🏻‍🦳",cls:"lorna"},
 {name:"Tito Ben",role:"52 · UNCLE",face:"👨🏻‍🦳",cls:"ben"},
 {name:"Jules",role:"22 · COUSIN",face:"🧑🏽‍🦱",cls:"jules"}
];
const scenes=[
 {place:"SA MAY GATE",room:"FRONT YARD",time:"SUNDAY · 3:42 PM",title:"Nandito na sila!",intro:"The gate is already open. Someone is calling from the kitchen, a kid is doing laps around the monobloc chairs, and the videoke is somehow on before everyone has arrived.",lines:[
  ["NARRATION","Mika steps into Lola's yard. Banderitas move above the handaan. Tito Ben is testing the microphone. A little cousin runs past with a hotdog-and-marshmallow skewer."],
  ["TITA LORNA","Ay, Mika! Dumating ka na rin! O, kumain ka na ba? Ilagay mo muna 'yang bag mo. Anak, pakiabot nga nung pitcher!"],
  ["TITO BEN","Testing, one, two! Sino ba nag-set ng videoke? Parang nasa concert tayo."],
  ["JULES","Family reunion o food review? Asking for a friend. Yung friend ko gutom."]
 ],extra:`<div class="food-strip"><span>LECHON</span><span>PANCIT</span><span>SPAGHETTI</span><span>LUMPIANG SHANGHAI</span><span>BARBECUE</span><span>LECHE FLAN</span></div><div class="mini-scene"><strong>Sa likod ng bahay</strong><p>Someone shouts, “Sino nagdala ng yelo?” Nobody answers. Three people answer at once anyway.</p></div>`,prompt:"Ano ang unang gagawin ni Mika?",options:[
  ["lorna","Greet Tita Lorna and help her carry the pitcher.","Tita Lorna beams. “Buti na lang nandito ka. Ikaw talaga maaasahan.” A familiar little task lands on Mika before she has even sat down."],
  ["sam","Find Sam near the cousins taking pictures.","Sam waves her phone. “Uy, finally! Save kita from the tita questions. No promises sa videoke.” You start the afternoon together."],
  ["food","Bring the food to the table, then grab a plate.","“Ayan, priorities,” Jules says. You help set the food down. Nobody is assigned a role yet; everyone is just trying to make space."]
 ]},
 {place:"SA DINING AREA",room:"THE HANDaan",time:"SUNDAY · 4:08 PM",title:"Kain muna!",intro:"The table is full and somehow still expanding. A plastic cover sticks to someone's elbow. Everyone is talking over everyone else.",lines:[
  ["NARRATION","Tita Lorna adds rice to Mika's plate without waiting for an answer. Across the table, Tito Ben tells the same work story he told last Christmas."],
  ["TITA LORNA","Mika, kamusta school? May boyfriend ka na ba? Twenty-one ka na, anak. Baka puro school na lang."],
  ["MIKA","Okay naman po, Tita. Tahimik ang love life. Parang library."],
  ["JULES","Tita, attendance muna bago relationship status? May roll call ba tayo?"],
  ["TITO BEN","Basta babae, dapat marunong din sa bahay. Hindi puro career. Paano pag may pamilya na?"],
  ["NARRATION","A few people laugh. Mika laughs too, a beat late. Someone asks who brought the spaghetti."]
 ],extra:`<div class="mini-scene"><strong>Family group chat · 4:11 PM</strong><p>“Sino may extra rice?” — sent by someone sitting two chairs away.</p></div>`,prompt:"Paano sasagot si Mika?",options:[
  ["joke","Laugh and make another joke to move on.","The table laughs and the conversation shifts to dessert. Mika gets a little breathing room, but the question is not really gone."],
  ["speak","Say, “Tita, okay lang po naman kahit wala pang boyfriend.”","Tita Lorna looks surprised, then says she is only asking. Sam notices Mika has had to explain a personal choice at lunch."],
  ["quiet","Smile, take a sip of juice, and let the question pass.","Nobody pushes for an answer. Mika keeps the peace for now, though the silence leaves the expectation untouched."]
 ]},
 {place:"MALAPIT SA KUSINA",room:"KITCHEN PASS-THROUGH",time:"SUNDAY · 4:25 PM",title:"Ang daming payo ni Tita",intro:"Mika brings an empty tray toward the kitchen. Tita Lorna follows with a stack of plates and the energy of someone who has prepared a whole speech.",lines:[
  ["TITA LORNA","Anak, dapat marunong ka rin sa gawaing bahay. Hindi puwedeng puro trabaho. Mahirap kapag pareho kayong career-oriented. Sino mag-aalaga sa pamilya?"],
  ["MIKA","Marunong naman po ako. May labada nga akong naghihintay sa bahay."],
  ["TITA LORNA","Good! Sinasabi ko lang. Kami noon, natutunan talaga namin. Para rin sa future mo 'yan."],
  ["NARRATION","She says it while wrapping two pieces of lumpia in a paper towel for Mika. The care is real. So is the expectation."]
 ],extra:`<div class="mini-scene"><strong>Kitchen sounds</strong><p>Plates clink. The electric fan rattles. From the living room: the same Tito singing the same chorus for the third time.</p></div>`,prompt:"Ano ang gagawin ni Mika sa payo?",options:[
  ["agree","Say, “Opo, Tita,” and help finish the plates.","Tita Lorna is relieved. She sees agreement; Mika sees one less conversation to manage. The old division of work stays unquestioned."],
  ["share","Say that household work should be shared by everyone.","Tita Lorna pauses. “Oo naman, dapat tumulong lahat,” she says, then adds that girls are usually more organized. The contradiction hangs there."],
  ["ask","Ask why the future family care is assumed to be her job.","Tita Lorna looks at Mika, not angry, just caught off guard. “Ganito lang kasi nakasanayan,” she answers. For once, the advice has to explain itself."]
 ]},
 {place:"PHOTO AREA",room:"FAMILY PHOTO SPOT",time:"SUNDAY · 4:46 PM",title:"Picture muna!",intro:"Someone calls for a family photo. Chairs scrape. People fix their hair. The little kids are told to stand still, which lasts approximately two seconds.",lines:[
  ["JULES","Picture muna bago kumain ulit! Mika, dito ka. Wait, may filter ako."],
  ["TITO BEN","Bilisan n'yo! Kanina pa ako nakangiti. Masakit na pisngi ko."],
  ["TITA LORNA","Mika, ayusin mo buhok mo. Smile! Huwag masyadong malapit sa camera."],
  ["NARRATION","The first photo is blurry. The second catches someone chewing. Sam takes another one, then a short video while Mika is laughing off-camera."]
 ],extra:`<div class="post-preview"><div class="post-top"><span class="avatar mika">👩🏻</span><span>Jules · Family Reunion</span></div><div class="post-image">FAMILY PHOTO<br>♡ 38</div><div class="post-caption">“Same people, same chaos. ❤️”</div><div class="post-stats">♡ 38 reactions　↗ 4 shares　·　FILTER PREVIEW</div></div>`,prompt:"The photo is ready to post. What does Mika do?",options:[
  ["consent","Ask everyone if they're okay with the photo being posted.","Jules checks with the group. Some people say yes, one aunt asks for a retake. It takes longer, but the photo is shared with more care."],
  ["filter","Suggest a filter and let Jules post it quickly.","The photo looks polished. A relative comments that Mika looks different without the filter. The edited version starts to feel like the preferred version."],
  ["private","Ask Jules to keep the photo in the family chat only.","Jules shrugs but agrees. “Okay, close friends lang.” Mika has made a boundary, though the video Sam took is still on Sam's phone."]
 ]},
 {place:"SA MAY SALA",room:"COUSINS' CORNER",time:"SUNDAY · 5:12 PM",title:"Uy, may pinost!",intro:"The cousins settle near the electric fan. In the next room, someone is packing food into reused ice cream containers even though dinner has barely ended.",lines:[
  ["JULES","Uy, may meme ako. ‘Modern women want traditional men but don't want traditional roles.’ HAHA. Share ko nga."],
  ["SAM","Jules, where's the joke? It makes women sound like they're all asking for something unreasonable."],
  ["JULES","Content lang 'yan. Hindi ibig sabihin lahat pinaniniwalaan ko. Share ko lang sa My Day, close friends naman."],
  ["NARRATION","A Messenger notification appears. Someone has saved the short clip from the family chat and forwarded it to another cousin. The repost reaches Facebook with a new caption. The clip begins with Mika saying, “...marunong sumunod...” and cuts to her laugh."],
  ["MIKA","Wait. That's not how it started."]
 ],extra:`<div class="chat-phone"><div class="phone-head">PAMILYA FOREVER 💬 <small>· 18 members</small></div><div class="chat-bubble">“HAHAHA nakita n'yo 'to?”<small>5:13 PM · Tita's phone</small></div><div class="chat-bubble right">“Context? Parang may na-miss.”<small>5:14 PM · Sam</small></div><div class="chat-bubble">“Grabe naman sumagot.”<small>5:14 PM · Unknown cousin</small></div></div>`,prompt:"What should happen to the clipped video?",options:[
  ["context","Ask for the full video and point out the missing beginning.","Sam says she has the longer recording. Jules is asked to stop forwarding the cropped version. Some relatives have already seen it."],
  ["private","Message Jules privately and ask him to remove it.","Jules deletes his message in the group, but someone has already saved the clip. The quiet correction cannot reach everyone who saw it."],
  ["public","Reply in the group chat so everyone sees the correction.","The group chat gets louder. Mika's response is visible, but now more relatives are discussing her tone than the original comment."]
 ]},
 {place:"SA PHONE NI MIKA",room:"THE FEED",time:"SUNDAY · 6:03 PM",title:"Hindi na lang sa group chat",intro:"A cousin reposts the clip outside the family group. The caption says Mika disrespected an elder. The comments arrive from people who were never at the reunion.",lines:[
  ["NARRATION","Some viewers disagree with how Mika spoke. Others make gendered insults about her being outspoken, unmarried, or “too modern.” A few share personal details they found on her public profile."],
  ["JULES","Uy, kumakalat na. May nag-tag sa'yo. I didn't think my share would go outside the group."],
  ["MIKA","I didn't even know I was being recorded for this."],
  ["SAM","Wait, don't reply to every comment. Let's check what's actually being shared."]
 ],extra:`<div class="post-preview"><div class="post-top"><span class="avatar">↗</span><span>Public repost · shared by a page</span></div><div class="post-image">“DISRESPECTFUL?”<br><small>SHORT CLIP · 00:08</small></div><div class="post-caption">“Kids these days don't know how to respect elders.”<br><b>Comments:</b> “I disagree with her tone.” · “Women like her need to be put in their place.” · “Here is the school she goes to...”</div><div class="post-stats">♡ 1.2K reactions　↗ 430 shares</div></div>`,prompt:"Which response best describes what is happening?",options:[
  ["criticism","Separate ordinary disagreement from targeted gendered abuse.","Mika notices that criticism of an argument is not the same as attacking her because she is a woman. The gendered insults and personal details are a different kind of harm."],
  ["block","Mute the thread and report comments that target or expose her.","Mika stops feeding the thread and reports the most harmful posts. She keeps a private record of what was shared, without reposting it."],
  ["reply","Post a quick response to defend herself against everyone.","Some people listen; others take screenshots and argue about her wording. The attention grows, and Mika feels pushed to explain herself to strangers."]
 ]},
 {place:"LIKOD NG BAHAY",room:"QUIETER CORNER",time:"SUNDAY · 7:20 PM",title:"Sino ang may hawak ng camera?",intro:"The videoke has finally paused. Mika asks Sam to show her the original recording. Sam looks down at the phone for a long moment before unlocking it.",lines:[
  ["SAM","I edited it. I cut out the comments before your joke. I wanted people to see how normal everyone acted about it. I thought the point would be obvious."],
  ["MIKA","You were defending me, pero you used my face and my voice. You didn't ask if I wanted to be part of it."],
  ["SAM","I know. I thought exposing the attitude mattered more. I didn't think it would spread like this."],
  ["MIKA","The comments at the table were real. But the clip isn't the whole story. And you don't get to decide for me what people see."],
  ["NARRATION","Sam's intention does not erase the edit. A camera records, but the person behind it still chooses what to show, what to cut, and when to post."]
 ],extra:`<div class="clip-compare"><div><small>FULL RECORDING</small><p>Several comments before Mika's joke. Other voices. A longer pause. Her laughter is part of a larger conversation.</p></div><div class="cut"><small>EDITED CLIP</small><p>Eight seconds, selected reaction, added caption. Posted without Mika's permission.</p></div></div>`,prompt:"What does Mika need Sam to understand?",options:[
  ["intent","Acknowledge Sam's intention, but ask for the post to be corrected.","Sam hears that the goal mattered, but the method still needs repair. Mika asks for the full context to be restored before anything else is shared."],
  ["consent","Make it clear that permission is not optional, even for a good cause.","Sam understands that Mika's image and voice are not raw material for an exposé. The first step is to stop sharing and ask Mika what she wants."],
  ["both","Say both things can be true: the sexism matters, and Sam crossed a line.","Sam nods. The family comments should not be excused, but neither should Sam's decision. Accountability has more than one direction."]
 ]},
 {place:"BAGO UMUWI",room:"DINING TABLE · EVENING",time:"SUNDAY · 8:06 PM",title:"Bago umuwi",intro:"The videoke is off. Plates are stacked. Someone is labelling the ice cream containers so nobody accidentally takes home the adobo instead of the leche flan.",lines:[
  ["SAM","I should've asked. I was so focused on making them look at what they were doing that I forgot you were the one who had to live with it."],
  ["MIKA","I want people to understand why those comments hurt. I just don't want strangers deciding who I am from eight seconds."],
  ["TITA LORNA","Mika, may iuuwi ka ha. And message me pag nakauwi ka na. Huwag masyadong late."],
  ["NARRATION","Tita Lorna says it while putting pancit into a reused ice cream tub. She means it. Earlier, she also repeated rules about what a woman should be. Both things can be true."],
  ["SAM","What do you want to happen to the video? I'll follow your lead."]
 ],extra:`<div class="mini-scene"><strong>Last family group chat message</strong><p>“Ingat sa pag-uwi everyone! Salamat sa food. Next reunion, sa inyo naman.”</p></div>`,prompt:"What should happen before Mika decides?",options:[
  ["family","Ask Sam to explain the edit to the family, not just to Mika.","Sam agrees to own the edit in the family chat. It may be awkward, but the people who received the clip should hear the correction."],
  ["pause","Take a little time before deciding what to say.","Sam agrees not to post or forward anything else. Mika gets room to think without another deadline from the internet."],
  ["lorna","Talk to Tita Lorna about the comments, away from the group.","Mika wants one real conversation, not a public argument. Tita Lorna may not agree immediately, but she can hear what the comments felt like."]
 ]},
 {place:"SA HULING DESISYON",room:"THE LAST MESSAGE",time:"SUNDAY · 8:24 PM",title:"Ano ang gusto mong maiwan?",intro:"The gate is almost closed. The last food containers are packed. Sam waits for Mika to decide what happens to the clip and the story around it.",lines:[
  ["SAM","Whatever you choose, I won't post another version without asking."],
  ["MIKA","I can't control what everyone already saw. But I can decide what I want to do next."],
  ["NARRATION","There is no perfect ending. There are only choices about truth, privacy, and who gets to tell the story."]
 ],extra:`<div class="mini-scene"><strong>Before the phone goes away</strong><p>Mika checks that the original recording and the edited post are not being shared again. The next step is hers to choose.</p></div>`,prompt:"What should happen to the story now?",options:[
  ["whole","Share the full context, with Mika's approval.","Mika reviews the full context and agrees to a correction. Sam will disclose the edit and make sure the correction does not expose more private details."],
  ["private","Take the video down and keep the matter private.","Mika chooses not to make this public. Sam removes the clip and respects her boundary. A private record can remain if Mika wants it."],
  ["viral","Let the exposé stay up and let the public decide.","The post keeps circulating. Sam is praised, but the edit stays hidden. The public story becomes simpler than what actually happened."]
 ]}
];
const endings={
 whole:{title:"The whole story",body:"Sam admits that she recorded and edited the clip, and Mika decides what context can be shared. The video is corrected with her permission. The family has to face two things at once: the comments that treated Mika's future as a role already assigned to her, and the way Sam took control of her image while trying to expose them. The conversation is uncomfortable, incomplete, and finally more honest. "},
 private:{title:"What we keep private",body:"Mika asks for the video to come down. Sam removes it and stops forwarding it. Mika keeps a private record of what happened in case she needs it later, but she does not owe the internet a public explanation. The family may not understand everything tonight. For now, Mika gets to choose what remains hers. "},
 villain:{title:"The perfect villain",body:"The exposé keeps circulating. People praise Sam for speaking out and direct their anger at Tita Lorna and Tito Ben. The edited clip becomes a neat story with a clear villain, while Sam's role in cutting and posting it stays hidden. The relatives' comments deserve scrutiny, but the crowd never sees the full pattern—or the person who shaped the footage. Outrage moves quickly; accountability is harder. "}
};
const sceneLabels=["SCENE 00","SCENE 01","SCENE 02","SCENE 03","SCENE 04","SCENE 05","SCENE 06","SCENE 07","SCENE 08"];
function castHTML(){return cast.map(p=>`<div class="cast-person" data-person="${p.cls}" tabindex="0" title="${p.name} · ${p.role}"><span class="avatar ${p.cls}">${p.face}</span><span><span class="cast-name">${p.name}</span><span class="cast-role">${p.role}</span></span></div>`).join("");}
function lineHTML([who,text]){
 if(who==="NARRATION")return `<p class="narration">${text}</p>`;
 const person=cast.find(p=>p.name.toUpperCase()===who);
 const cls=person?person.cls:"";
 const face=person?person.face:"💬";
 const personName=person?person.name:who;
 return `<div class="dialogue ${cls}-line" data-speaker="${cls}" tabindex="0"><span class="line-avatar avatar ${cls}" aria-hidden="true">${face}</span><div class="dialogue-copy"><span class="speaker-tag">${personName}</span><p>${text}</p></div></div>`;
}
function bindSpeakerHover(){
 const profiles=[...$("#castColumn").querySelectorAll(".cast-person")];
 const bubbles=[...dialog.querySelectorAll(".dialogue[data-speaker]")];
 const clear=()=>{profiles.forEach(p=>p.classList.remove("is-speaking"));bubbles.forEach(b=>b.classList.remove("speaker-linked"));};
 const activate=(key)=>{
  clear();
  profiles.filter(p=>p.dataset.person===key).forEach(p=>p.classList.add("is-speaking"));
  bubbles.filter(b=>b.dataset.speaker===key).forEach(b=>b.classList.add("speaker-linked"));
 };
 profiles.forEach(p=>{
  p.addEventListener("mouseenter",()=>activate(p.dataset.person));
  p.addEventListener("mouseleave",clear);
  p.addEventListener("focus",()=>activate(p.dataset.person));
  p.addEventListener("blur",clear);
 });
 bubbles.forEach(b=>{
  b.addEventListener("mouseenter",()=>activate(b.dataset.speaker));
  b.addEventListener("mouseleave",clear);
  b.addEventListener("focus",()=>activate(b.dataset.speaker));
  b.addEventListener("blur",clear);
 });
}
function renderScene(){
 const s=scenes[state.scene];
 $("#sceneLabel").textContent=sceneLabels[state.scene];
 $("#scenePlace").textContent=s.place;
 $("#roomTag").textContent=s.room;
 $("#sceneTime").textContent=s.time;
 $("#beatCount").textContent=`MOMENT ${String(state.scene+1).padStart(2,"0")}`;
 $("#progressText").textContent=`${String(state.scene+1).padStart(2,"0")} / 10`;
 $("#progressFill").style.width=`${(state.scene+1)/10*100}%`;
 $("#castColumn").innerHTML=castHTML();
 $("#houseScene").dataset.scene=String(state.scene);
 dialog.innerHTML=`<h2>${s.title}</h2><p class="scene-intro">${s.intro}</p><div class="dialogue-list">${s.lines.map(lineHTML).join("")}</div>${s.extra||""}`;
 bindSpeakerHover();
 $("#prevButton").disabled=state.scene===0;
 $("#autoHint").textContent=state.choices[state.scene]?"Choice saved · story continues":"Choose a response to continue";
 if(state.choices[state.scene])showReaction(state.choices[state.scene]);
 else renderOptions();
 $("#houseScene").scrollIntoView({block:"start",behavior:"smooth"});
}
function renderOptions(){
 const s=scenes[state.scene];
 choicesEl.innerHTML=`<p class="choice-prompt">${s.prompt}</p><div class="choice-list">${s.options.map(([id,label])=>`<button class="choice-button" type="button" data-choice="${id}"><span>${label}</span><span class="arrow">→</span></button>`).join("")}</div>`;
}
function showReaction(id){
 const s=scenes[state.scene], option=s.options.find(x=>x[0]===id);
 if(!option){renderOptions();return;}
 choicesEl.innerHTML=`<p class="choice-prompt">MIKA'S MOMENT · YOUR CHOICE</p><div class="reaction"><strong>WHAT HAPPENS NEXT</strong>${option[2]}</div>`;
}
function applyChoice(sceneIndex,id){
 const s=scenes[sceneIndex],option=s.options.find(x=>x[0]===id);if(!option)return;
 state.choices[sceneIndex]=id;
 if(sceneIndex===0){state.flags.familyAwareness+=id==="lorna"?0:id==="sam"?1:0;state.flags.samTrust=id==="sam"?1:0;}
 if(sceneIndex===1){state.flags.mikaResponse=id;state.flags.familyAwareness+=id==="speak"?1:0;}
 if(sceneIndex===2){state.flags.familyAwareness+=id==="ask"?1:id==="share"?1:0;}
 if(sceneIndex===3){state.flags.privacy=id==="private"||id==="consent"?1:0;state.flags.consent=id;}
 if(sceneIndex===4){state.flags.evidence=id==="context";state.flags.publicExposure=id==="public"?1:0;}
 if(sceneIndex===5){state.flags.privacy+=id==="block"?1:0;state.flags.publicExposure+=id==="reply"?1:0;state.flags.familyAwareness+=id==="criticism"?1:0;}
 if(sceneIndex===6){state.flags.samTrust=id==="both"?2:id==="consent"?0:1;state.flags.consent=id;}
 if(sceneIndex===7){state.flags.familyAwareness+=id==="family"?1:id==="lorna"?1:0;state.flags.privacy+=id==="pause"?1:0;state.flags.samTrust=id==="family"?2:state.flags.samTrust;}
 showReaction(id);
 $("#autoHint").textContent="Next moment loading…";
 choicesEl.querySelectorAll("button").forEach(b=>b.disabled=true);
 tone(420,.07);
 clearTimeout(state.advanceTimer);
 state.advanceTimer=setTimeout(()=>{if(sceneIndex<8){state.history.push(sceneIndex);state.scene=sceneIndex+1;renderScene();tone(330,.05);}else showOutcome(id);},1050);
}
function showOutcome(finalChoice){
 let key=finalChoice==="whole"?"whole":finalChoice==="private"?"private":"villain";
 state.ending=key;
 if(key==="whole"&&state.flags.samTrust===0){endings.whole.body+=" Mika also names the times she stayed quiet or changed the subject; the story does not pretend speaking up was easy.";}
 if(key==="private"&&state.flags.evidence){endings.private.body+=" The full clip and screenshots stay in a private folder rather than becoming another public post.";}
 if(key==="villain"&&state.flags.publicExposure){endings.villain.body+=" The public argument becomes louder because the clip was challenged in the group before it spread.";}
 story.classList.add("hidden");ending.classList.remove("hidden");
 $("#endingTitle").textContent=endings[key].title;
 $("#endingBody").innerHTML=`<p>${endings[key].body}</p><p>${state.flags.familyAwareness>1?"Some relatives begin to question why those comments sounded so ordinary in the first place.":"Not everyone changes their mind. The pattern is still there, even after the post disappears."}</p><p>${state.flags.mikaResponse==="speak"?"Mika remembers that she did speak, even if the table did not know what to do with it.":state.flags.mikaResponse==="quiet"?"Mika remembers the answer she did not give. Silence helped her get through lunch; it did not mean the comment was harmless.":"Mika remembers how quickly a joke can become the only part of a story people repeat."}</p>`;
 window.scrollTo({top:0,behavior:"smooth"});tone(260,.2);
}
function start(){intro.classList.add("hidden");ending.classList.add("hidden");story.classList.remove("hidden");state.scene=0;state.history=[];state.choices={};state.flags={mikaResponse:"",samTrust:0,privacy:0,publicExposure:0,evidence:false,familyAwareness:0,consent:""};renderScene();tone(440,.12);}
function restart(){clearTimeout(state.advanceTimer);state.scene=0;state.history=[];state.choices={};state.ending=null;state.flags={mikaResponse:"",samTrust:0,privacy:0,publicExposure:0,evidence:false,familyAwareness:0,consent:""};state.sound=false;$("#soundToggle").setAttribute("aria-pressed","false");$("#soundLabel").textContent="SOUND OFF";const audio=$("#reunionAudio");if(audio){audio.pause();audio.currentTime=0;}ending.classList.add("hidden");story.classList.add("hidden");intro.classList.remove("hidden");stopSound();window.scrollTo({top:0,behavior:"smooth"});}
function rebuildFlags(){
 state.flags={mikaResponse:"",samTrust:0,privacy:0,publicExposure:0,evidence:false,familyAwareness:0,consent:""};
 Object.entries(state.choices).forEach(([raw,id])=>{
  const i=Number(raw);
  if(i===0){state.flags.familyAwareness+=id==="sam"?1:0;state.flags.samTrust=id==="sam"?1:0;}
  if(i===1){state.flags.mikaResponse=id;state.flags.familyAwareness+=id==="speak"?1:0;}
  if(i===2)state.flags.familyAwareness+=id==="ask"||id==="share"?1:0;
  if(i===3){state.flags.privacy=id==="private"||id==="consent"?1:0;state.flags.consent=id;}
  if(i===4){state.flags.evidence=id==="context";state.flags.publicExposure=id==="public"?1:0;}
  if(i===5){state.flags.privacy+=id==="block"?1:0;state.flags.publicExposure+=id==="reply"?1:0;state.flags.familyAwareness+=id==="criticism"?1:0;}
  if(i===6){state.flags.samTrust=id==="both"?2:id==="consent"?0:1;state.flags.consent=id;}
  if(i===7){state.flags.familyAwareness+=id==="family"||id==="lorna"?1:0;state.flags.privacy+=id==="pause"?1:0;state.flags.samTrust=id==="family"?2:state.flags.samTrust;}
 });
}
function previous(){if(state.scene<=0)return;clearTimeout(state.advanceTimer);const prev=state.scene-1;for(let i=prev;i<scenes.length;i++)delete state.choices[i];state.scene=prev;state.history=state.history.filter(x=>x<prev);rebuildFlags();renderScene();}
function replay(){clearTimeout(state.advanceTimer);delete state.choices[state.scene];rebuildFlags();renderScene();}
function notes(){const d=$("#notesDialog");if(typeof d.showModal==="function")d.showModal();else d.setAttribute("open","");}
function setupAudio(){
 const audio=$("#reunionAudio");
 if(audio){audio.volume=.18;return audio;}
 return null;
}
function tone(){ /* The uploaded soundtrack replaces the old synthesized test tones. */ }
function startSound(){
 const audio=setupAudio();if(!audio)return;
 const play=audio.play();
 if(play&&typeof play.catch==="function"){
  play.catch(()=>{$("#soundLabel").textContent="TAP SOUND AGAIN";});
 }
}
function stopSound(){
 const audio=$("#reunionAudio");
 if(audio)audio.pause();
}
function toggleSound(){
 state.sound=!state.sound;
 $("#soundToggle").setAttribute("aria-pressed",String(state.sound));
 $("#soundLabel").textContent=state.sound?"SOUND ON":"SOUND OFF";
 if(state.sound)startSound();else stopSound();
}
$("#startButton").addEventListener("click",start);
$("#restartButton").addEventListener("click",restart);
$("#restartEnding").addEventListener("click",restart);
$("#prevButton").addEventListener("click",previous);
$("#replayButton").addEventListener("click",replay);
$("#soundToggle").addEventListener("click",toggleSound);
$("#notesButton").addEventListener("click",notes);
$("#notesEnding").addEventListener("click",notes);
$("#homeLink").addEventListener("click",e=>{e.preventDefault();restart();});
$("#notesDialog").addEventListener("click",e=>{if(e.target===$("#notesDialog"))$("#notesDialog").close();});
choicesEl.addEventListener("click",e=>{const b=e.target.closest("[data-choice]");if(!b||b.disabled)return;applyChoice(state.scene,b.dataset.choice);});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("#notesDialog").open)$("#notesDialog").close();});
})();
