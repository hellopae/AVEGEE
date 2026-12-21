// Pin Web Animations to Playwright's clock at creation, before slow screenshot IO.
const animate=Element.prototype.animate;
Element.prototype.animate=function(...args){
 const a=animate.apply(this,args);
 a.saved=performance.now();a.pause();a.currentTime=0;
 return a;
};
void 0;
