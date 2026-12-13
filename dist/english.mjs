// Translate the *same* generated items without drawing new random numbers.
// The type index and printed parameters are part of the frozen P3 protocol.
export function english(q) {
  const s=q.input, nums=s.match(/\d+/g)||[], [a,b,c,d,e]=nums, word=s.match(/^[a-z]+/i)?.[0];
  const txt=(input,why)=>({...q,input,text:input,why});
  if(q.type===undefined){
    switch(q.n){
      case 1:return txt(`Fold a rope in half ${a} times. Cut all layers at the midpoint. How many pieces?`,`There are 2^${a} distinct cuts. Add one for the last piece.`);
      case 2:return txt(`Count ${word[0]} in ${word}.`,`Matching positions: ${[...word].flatMap((x,i)=>x===word[0]?[i+1]:[]).join(', ')}.`);
      case 3:return txt(`How many integers from 1 through ${b} contain digit 1?`,'There are 19 up to 99. Each three-digit number in this range also contains a 1.');
      case 4:return txt(`Keep odd positions of ${a} (from 1), then reverse.`,'Take digits 1, 3, 5 and 7, then read backwards.');
      case 5:return txt(`Weights ${s.match(/[RGB]>[RGB]/g).join(', ')}. Which is heaviest (R,B,G)?`,'Trace the inequalities. If two candidates are incomparable, the answer is X.');
      case 6:{const [r,p,z]=s.split('排一行')[1].match(/[ABCD]/g);return txt(`Line up ABCD. ${r} immediately left of ${p}. ${z} right of ${p}, not adjacent. Letter at position ${a} from left?`,`The constraints force the order ${r}${p}${[...'ABCD'].find(v=>![r,p,z].includes(v))}${z}.`)}
      case 7:return txt(`Count overlapping occurrences of ${s.match(/中([A-Z]+)/)[1]} in ${word}.`,'Try every possible starting position, advancing one character at a time.');
      case 8:return txt(`Two fair independent six-sided dice. Given at least one ${a}, probability of sum ${b}?`,'There are 11 ordered outcomes with that face. Count both orders unless the dice match.');
      case 9:return txt(`x=${a}. Repeat ${b} times: if odd use 3x+1, else halve. Final x?`,'Use the previous result to decide which rule to apply. The initial value is step zero.');
      case 10:return txt(`Increasing arithmetic progression of ${a} terms, mean ${b}. Value at position ${c}?`,'Only the middle term is fixed by the mean. The difference is unknown.');
    }
  }
  switch(q.type){
    case 0:return txt(`Lin is ${a} from front, ${b} from back. Queue length?`,'Add the ranks and subtract one because Lin is included in both.');
    case 1:return txt(`Buses every ${a} min. Minutes from departure #${b} to #${c}?`,'Multiply the interval by the difference in departure numbers.');
    case 2:return txt(`Day ${a} of a 7-day week. Day after ${b} days (1-7)?`,'Count forward by the remainder after dividing by seven.');
    case 3:return txt(`Repeat 1 through ${b}. Term #${c}?`,'Subtract one before taking the remainder, then add one back.');
    case 4:return txt(`Lights flash every ${a} and ${b} s. Together now. Seconds to next joint flash?`,'Find the smallest positive multiple of both periods.');
    case 5:return txt(`Race, ${s.match(/\d早于\d/g).map(v=>v.replace('早于',' before ')).join(', ')}. Runner at rank ${nums.at(-1)}?`,'Start with the runner nobody precedes, then follow the chain.');
    case 6:return txt(`Well ${a} m deep. Climb ${b} m daily, slip ${c} m nightly. Exit on which day?`,'Count the net gains until one more climb reaches the rim. There is no final slip.');
    case 7:return txt(`${a} people shake hands once per pair, except within a group of ${b}. How many shakes?`,'Subtract the pairs within the group from all unordered pairs.');
    case 8:return txt(`Count ${s.match(/几个(.)/)[1]} in ${word}.`,'Scan from left to right and count just the target letter.');
    case 9:return txt(`${a} vs ${b}. How many positions differ?`,'Compare the two strings one column at a time.');
    case 10:return txt(`How many distinct letters occur exactly twice in ${word}?`,'Count the frequency of each letter and keep only frequencies of two.');
    case 11:return txt(`${word}: count equal adjacent pairs, overlaps allowed.`,'A run of n equal characters contributes n−1 pairs.');
    case 12:return txt(`Count ${s.match(/中([A-Z]+)/)[1]} in ${word}, overlaps allowed.`,'Advance a single position after each match.');
    case 13:return txt(`Longest run length of ${word[0]} in ${word}?`,'Split at each other letter and count the longest segment.');
    case 14:return txt(`${word}: position from left of occurrence #${a} of ${s.match(/个(.)/)[1]} from right (1-based)?`,'Locate the requested occurrence from the right. Report its left-based index.');
    case 15:{let [,x,y]=s.match(/左(.)右(.)/);return txt(`${word}: count pairs i<j with ${x} at i, ${y} at j.`,`For every ${y}, count earlier ${x}s. Sum these counts.`)}
    case 16:return txt(`Count integers 1..${b} divisible by ${c} or ${d}.`,'Add the two counts and subtract the multiples of the least common multiple.');
    case 17:return txt(`${a} red, ${b} blue balls. Draw 2 uniformly without replacement. P(both red)?`,'Multiply the first red probability by the conditional probability of another red.');
    case 18:return txt(`${a} numbers average ${b}. Remove ${c}. New mean?`,'Subtract the removed value from the total and divide by the remaining count.');
    case 19:return txt(`${a}^${b} modulo ${c}?`,'Reduce modulo the divisor after each multiplication.');
    case 20:return txt(s,'Eliminate y by scaling the equations and subtracting.');
    case 21:return txt(`Fair independent d6 pair. Given sum ${c}, P(at least one is ${e})?`,'Enumerate ordered rolls with that sum and count those containing the specified face.');
    case 22:return txt(`Choose 3 from ${a} men and ${b} women. Number of groups with exactly ${d} ${d==="1"?"man":"men"}?`,'Multiply the choices for men by the choices for women, ignoring order.');
    case 23:return txt(`${a} rises ${b}% then falls ${c}%. Final value?`,'Apply the discount to the increased price.');
    case 24:return txt(`Keep ${s.includes('奇')?'odd':'even'} positions of ${a} (from 1), then reverse.`,'Select the requested positions first, then reverse the result.');
    case 25:return txt(`Reverse ${a}, then replace every ${b} by ${c}.`,'Read backwards and substitute every matching digit.');
    case 26:return txt(`Rotate ${a} left ${b} places. First ${c} digits?`,'Move the prefix to the end, then take the required length.');
    case 27:return txt(`Unique digits of ${a} joined in ${s.includes('升')?'ascending':'descending'} order?`,'Keep each different digit once before sorting.');
    case 28:return txt(`x=${a}. Repeat ${b} times: if odd add ${c}, else halve. Final x?`,'Apply one branch per step. The starting value is step zero.');
    case 29:return txt(`${a}: join digits at positions ${nums.slice(1,-1).join(',')} (from 1).`,'Read the original string at the listed positions in that exact order.');
    case 30:return txt(`${a}: swap digits within each consecutive pair, then join.`,'Keep each pair in its original place.');
    case 31:return txt(`Delete all ${b}s in ${a}. Join digits in even positions (from 1).`,'Renumber the shortened string before taking positions 2, 4, 6, 8 and 10.');
    case 32:return txt(s,'Substitute a if known. An inequality alone can leave several valid values.');
    case 33:return txt(`Height order ${a}>${b}, ${c}>${d}. Tallest person ID?`,'Check if one person is necessarily taller than both others.');
    case 34:return txt(`Positive integers a<b, a*b=${a}. Find a.`,'Enumerate distinct positive factor pairs in increasing order.');
    case 35:return txt(`Rectangle perimeter ${a}. Length exceeds width${b?' by '+b:''}. Width?`,'Half the perimeter gives the sum. Check whether the difference is fixed.');
    case 36:return txt(`Increasing arithmetic progression, ${a} terms, mean ${b}. Term #${c}?`,'Only the central term must equal the mean. A different position depends on the step.');
    case 37:return txt(s,'Subtract to eliminate b. The sum of the equations still contains 2b.');
    case 38:return txt(`${a} people. ${b} sing, ${c} dance${s.includes('均')?', all do at least one':''}. How many do both?`,'The overlap is the sum of the counts minus the size of the union. Check if that size is known.');
    case 39:return txt(`Integer x in [${a},${b}], x mod ${c}=${d}. Find x.`,'Step by the divisor to check all values in the interval with this remainder.');
    default:throw Error('Unknown item type');
  }
}
