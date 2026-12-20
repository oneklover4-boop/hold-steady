// Your own lines. Used by coach Kai in the app and by the hourly notifications (scripts/job.js).
// To add more: add another ['Short title', 'The quote'] line.
var HS_QUOTES = [
  ['Lock in', 'Forcing a trade is literally gambling, you\u2019re just like all the other bumps if you fucking do it, lock in I beg!'],
  ['Trust the process', 'Just trust the process and stop rushing it, this takes time.'],
  ['Don\u2019t make it harder', 'Trading is one of the hardest things for a reason, stop just making it fucking harder by getting owned by some silly voices in your head\ud83d\ude2d\ud83d\ude2d'],
  ['From your profitable self', 'I swear to you, this is a message from my profitable self, just start fucking relaxing and being okay with no trades, just use your IQ and take trades you\u2019re actually confident in.'],
  ['Same habits, same results', 'If you keep going back to the same shitty habits, you will never be able to change.'],
  ['Chase those dreams', 'Chase those dreams, silence those haters.'],
  ['Everything on the line', 'Imagine everything was on the line: would you do any of these poor things you do now?'],
  ['If they can, you can', 'If they can do it so can you. Just control your mind, it\u2019s your only problem now.'],
  ['Focus on today', 'Just stop thinking ahead. Focus on today and think, what can I do which will contribute to my domination on the markets!'],
  ['Have some self respect', 'Stop embarrassing yourself and letting the intrusive thoughts take over. Have some self respect.'],
  ['Stop rushing it', 'Trust the process. Stop rushing it.'],
  ['Missing costs nothing', 'Missing an opportunity costs you nothing. Forcing one can cost you everything you\u2019ve worked for.'],
  ['Just relax', 'You\u2019re trying to achieve in weeks what takes people years. Just fucking relax.'],
  ['A year from now', 'Imagine where you could be in a year if you stopped repeating the same mistakes.'],
  ['Keep every promise', 'Imagine waking up tomorrow knowing you actually kept every promise you made to yourself today.'],
  ['Your younger self', 'Imagine telling your younger self that you gave up because you couldn\u2019t be patient.'],
  ['Let time pass', 'Please stop making the journey harder than it needs to be. Follow your rules and let time pass.'],
  ['For that little kid', 'Do it for that little kid who dreamed of this for so long. Don\u2019t sacrifice his dreams for five minutes of satisfaction.'],
  ['You said you\u2019d be different', 'You said you were going to be different. So why are you repeating the same habits that cause so many people to fail?'],
  ['Years ahead of you', 'Bro, just fucking relax. You have years ahead of you. You don\u2019t need to achieve everything today.'],
  ['Remember why you started', 'Remember why you started. Remember who doubted you. Now put your emotions aside and follow your fucking rules.'],
  ['Tonight\u2019s victory', 'Imagine going to bed tonight knowing you didn\u2019t give in to a single trading impulse. That is a victory, regardless of your P&L.']
];
// Which quotes go where (numbers are positions in the list above, counting from 0).
var HS_SETS = {
  // Hourly notifications: 8 AM to 11 PM plus 1 AM = 17, shuffled daily, no repeats.
  notify: [17, 18, 19, 20, 21, 5, 13, 15, 12, 14, 7, 4, 8, 10, 11, 16, 6],
  // Kai, the character in the corner.
  kai: [1, 3, 16, 13, 14, 7, 8, 10, 19, 5],
  // Urge / emergency button.
  urge: [0, 2, 4, 6, 9, 11, 17, 18, 20, 21, 12, 15],
  // Fixed trading reminders: minutes after midnight UK -> quote. 2:25 PM and 2:55 PM.
  fixed: { 865: 11, 895: 17 }
};
HS_QUOTES.sets = HS_SETS;
if (typeof module !== 'undefined') module.exports = HS_QUOTES;
