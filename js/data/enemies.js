// Enemy cards (one per initiative slot goes in a mission's Display) and Overlord dashboards.
window.EUS=window.EUS||{};
EUS.ENEMY_CARDS=[
 [1,'vormacht-grunts','Vormacht Grunts','core'],[1,'ravagers','Ravagers','core'],[1,'awakened','Awakened','worldkiller'],
 [2,'vormacht-heavy','Vormacht Heavy','core'],[2,'reaver','Reaver','core'],[2,'berserker','Berserker','worldkiller'],
 [3,'vormacht-fireteam','Vormacht Fireteam','core'],[3,'stalkers','Stalkers','core'],[3,'spotter-drones','Spotter Drones','core'],
 [4,'dominator','Dominator','core'],[4,'enslaver','Enslaver','core'],[4,'gun-drone','Gun Drone','core'],
 [5,'warleader','Warleader','core'],[5,'headhunter','Headhunter','core'],[5,'warbringer','Warbringer','core'],
 [6,'marauder','Marauder','core'],[6,'mind-killer','Mind Killer','core'],[6,'assault-drone','Assault Drone','worldkiller'],
 [7,'gate-shaper','Gate Shaper','core'],[7,'hunter-killer','Hunter Killer','core'],[7,'thought-reaper','Thought Reaper','worldkiller'],
].map(([init,id,name,box])=>({init,id,name,box}));
EUS.DASHBOARDS=[['kaazag','Kaazag','core'],['gravity-maw','Gravity Maw','core'],['world-killer','World Killer','worldkiller'],['the-seer','The Seer','worldkiller']].map(([id,name,box])=>({id,name,box}));
// Bosses with no dashboard art here.
EUS.OTHER_BOSSES=['The Crippler','The Shadow Hunter','Fist of Kaazag','Thought Eater','The Void','Red Death','Ultimate Horror','The Harbinger','The Juggernaut','The Flayer'];
