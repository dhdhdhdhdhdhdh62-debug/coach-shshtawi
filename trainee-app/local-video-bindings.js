/* Local exercise video bindings: files hosted inside this repository. */
(function(){
'use strict';
var traineeBase=location.pathname.indexOf('/coach-app/')>=0?'../trainee-app/':(location.pathname.indexOf('/trainee-app/')>=0?'./':'trainee-app/');
var rootBase=(location.pathname.indexOf('/coach-app/')>=0||location.pathname.indexOf('/trainee-app/')>=0)?'../':'./';
var items={
"15":["TRX Chest Press","assets/videos/chest/TRX Chest Press.mp4"],
"18":["TRX Chest Fly","assets/videos/chest/TRX Chest Fly.mp4"],
"20":["Smith Machine Bench Press (side view)","Smith Bench Press (side view).mp4"],
"24":["TRX Push Up","assets/videos/chest/TRX Push Up.mp4"],
"28":["Smith Machine Decline Bench Press","Smith Decline Bench Press.mp4"],
"50":["TRX Pullover","assets/videos/chest/TRX Pullover.mp4"],
"56":["TRX Wide Grip Row","assets/videos/chest/TRX Wide Grip Row.mp4"],
"62":["TRX Bent Knee Row","assets/videos/chest/TRX Bent Knee Row.mp4"],
"63":["TRX Standing Wide Grip Row","assets/videos/chest/TRX Standing Wide Grip Row.mp4"],
"64":["TRX Standing Row","assets/videos/chest/TRX Standing Row.mp4"],
"82":["Smith Machine Deadlift","Smith Deadlift.mp4"],
"102":["TRX Shoulders Front Raise","assets/videos/chest/TRX Shoulders Front Raise.mp4"],
"105":["TRX Pike","assets/videos/chest/TRX Pike.mp4"],
"117":["TRX Standing Rear Delt Row","assets/videos/chest/TRX Standing Rear Delt Row.mp4"],
"121":["TRX Face Pull","assets/videos/chest/TRX Face Pull.mp4"],
"130":["TRX Bicep Curl","assets/videos/chest/TRX Bicep Curl.mp4"],
"139":["TRX Overhead Bicep Curl","assets/videos/chest/TRX Overhead Bicep Curl.mp4"],
"142":["TRX Hammer Curl","assets/videos/chest/TRX Hammer Curl.mp4"],
"149":["TRX Tricep Extension","assets/videos/chest/TRX Tricep Extension.mp4"],
"193":["TRX Tuck Knee","assets/videos/chest/TRX Tuck Knee.mp4"],
"212":["TRX Side Bridge","assets/videos/chest/TRX Side Bridge.mp4"],
"214":["TRX Body Saw","assets/videos/chest/TRX Body Saw.mp4"],
"218":["TRX AB Rollout","assets/videos/chest/TRX AB Rollout.mp4"],
"220":["TRX Mountain Climber","assets/videos/chest/TRX Mountain Climber.mp4"],
"223":["Smith Machine Front Squat","Smith Front Squat.mp4"],
"227":["Smith Machine Back Squat","Smith Back Squat.mp4"],
"235":["TRX Lunge","assets/videos/chest/TRX Lunge.mp4"],
"236":["TRX Reverse Lunge to Knee Drive","assets/videos/chest/TRX Reverse Lunge to Knee Drive.mp4"],
"237":["Smith Bulgarian Split Squat","Smith Bulgarian Split Squat.mp4"],
"239":["TRX Pistol Squat","../TRX Pistol Squat.mp4"],
"248":["TRX Romanian Deadlift","assets/videos/chest/TRX Romanian Deadlift.mp4"],
"253":["TRX Hamstring Curl","assets/videos/chest/TRX Hamstring Curl.mp4"],
"264":["TRX Glute Bridge","../TRX Glute Bridge.mp4"],
"266":["Smith Sumo Deadlift","Smith Sumo Deadlift.mp4"],
"288":["Smith Standing Calf Raise","Smith Standing Calf Raise.mp4"],
"294":["TRX Calf Raise","../TRX Calf Raise.mp4"],
"449":["Smith Machine Hip Thrust","Smith Hip Thrust.mp4"],

"451":["Cat-Cow Stretch","assets/videos/chest/Cat Cow Stretch.mp4"],
"452":["Doorway Chest Stretch","assets/videos/chest/Doorway Chest Stretch.mp4"],
"453":["Overhead Triceps Stretch","assets/videos/chest/Overhead Tricep Stretch.mp4"],
"454":["Rear Deltoid Stretch","assets/videos/chest/Rear Deltoid Stretch.mp4"],
"455":["Standing Side Bend Stretch","assets/videos/chest/Side Tilt.mp4"],
"456":["Bench Kneeling Lat Stretch","Bench Kneeling Lat Stretch.mp4"],
"457":["Child's Pose Back Stretch","Child's Pose Back Stretch.mp4"],
"458":["Downward-Facing Dog","Downward Facing Dog.mp4"],
"459":["Half-Kneeling Hip Flexor Stretch","Hip Flexor Stretch.mp4"],
"460":["Kneeling Hamstring Stretch","Kneeling Hamstring Stretch.mp4"],
"461":["Lunging Calf Stretch","Lunging Calf Stretch.mp4"],
"462":["Lying Figure-Four Glute Stretch","Lying Glute Stretch.mp4"],
"463":["Standing Forward Bend Stretch","Standing Forward Bending.mp4"],
"464":["Standing Knee-to-Chest Stretch","Standing Knee to Chest Stretch.mp4"],
"465":["Upward-Facing Dog","assets/videos/chest/Upward Facing Dog.mp4"]
};
Object.keys(items).forEach(function(id){
 var item=items[id],file=item[1],url;
 if(file.indexOf('../')===0)url=rootBase+file.slice(3);
 else url=traineeBase+file;
 window.CSH_REAL_VIDEOS=window.CSH_REAL_VIDEOS||{};
 window.CSH_REAL_VIDEOS[id]={name:item[0],url:url,mine:true,local:true};
});
})();