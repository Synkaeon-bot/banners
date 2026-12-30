// Synkaeon Signature. The release line and the artwork stay independently editable.
const SIGNATURE_STYLES = ['Genesis', 'Velocity', 'Silk', 'Control', 'Duality', 'Radiance', 'Monochrome', 'Violet eclipse'];
(() => {
  const products = ['Velocity', 'Duality', 'Radiance', 'Violet eclipse'];
  const flat = ['Control', 'Duality', 'Monochrome'];
  GROUPS.Phone.push(...products);
  for (const name of SIGNATURE_STYLES) {
    const product = products.includes(name);
    const finish = flat.includes(name) ? 'editorial' : 'hero';
    PRESETS[name] = {color: name === 'Monochrome' ? 'Graphite' : 'Violet', font: 'lexend'};
    EDITIONS[name] = [name === 'Silk' ? 'silk' : '',finish,product];
    LAYOUT[name] = S => {
      const K = heroKit(S,EDITIONS[name][0],product);
      const {w,h,u,wide,light,d,ink,main,soft,glow,paint,halo,frame,handset} = K;
      const p = K.R.p, dark = light ? p[98] : '#0a0a0f';
      const chrome = usesChrome(d,finish);
      const brand = (x,y,W,a='start') => {
        const X = x*w - (a === 'middle' ? W/2 : a === 'end' ? W : 0);
        return chrome ? logo('line',X,y*h-lh('line',W)/2,W,K.R,S.logo)
          : seal(X,y*h,W,'line',ink);
      };
      function seal(x,y,width,key,fill) {
        const m = MONO[key], k = width/m.w;
        return `<g data-edit="logo"><path transform="translate(${x} ${y-65*k}) scale(${k})" fill-rule="evenodd" fill="${fill}" d="${m.path}"/></g>`;
      }
      const model = (x,y,W,z,a='start',weight=710) =>
        label(x*w,y*h,W*w,z*u,firstDevice(d),ink,{a,wg:weight,ls:-.055},1,.14);
      const title = (x,y,W,z,a='start') =>
        label(x*w,y*h,W*w,u*z,K.title,main,{a,wg:510,ls:-.036},1,.28);
      const tag = (x,y,W,a='start') =>
        label(x*w,y*h,W*w,u*.043,clean(d.tag),soft,{a,wg:420,ls:.012},1,.28);
      const version = (x,y,W,a='start') => releaseMark(K,x*w,y*h,W*w,.085*u,a);
      const mast = (x,y,width=.49) => brand(x,y,width*u) + version(x+(width+.031)*u/w,y,.18);
      const mid = 'middle', end = 'end';
      const custom = K.key && K.key !== 'silk';
      let s = box(0,0,w,h,0,dark);
      // Keep the original 1:2 wallpaper ratio. Anchor the curl just above the lower third.
      function fold(x,y,width,opacity) {
        return `<image data-scene="silk" href="${SCENES.silk}" x="${x-width/2}" y="${y-1.18*width}" width="${width}" height="${width*2}" opacity="${opacity}"/>`;
      }
      if (K.key === 'silk') s += fold(w*.5,h*.56,Math.max(w,h/2),name === 'Silk' ? (light ? .67 : 1) : (light ? .24 : .45));
      else if (custom) s += K.scene(.735,.5,1,`opacity="${light ? .24 : .54}"`);
      const ax = !wide ? .5 : name === 'Duality' ? .25 : .75;
      const ay = wide ? .5 : .592;
      const x = ax*w, y = ay*h, r = Math.min(.46*h,.42*w);
      const art = (body) => `<g data-edit="shape">${body}</g>`;
      const poly = (points,fill,opacity=1) => `<path d="M${points}Z" fill="${fill}" opacity="${opacity}"/>`;
      const vertical = stops => paint(stops,true);
      let copy = '';
      switch (name) {
        case 'Genesis': {
          // A low ridge of light echoes the illuminated official masthead.
          const base = h*.897;
          s += halo(w*.54,base,w*.63,p[50],light ? .27 : .76);
          let layers = '';
          for (let i=0;i<4;i++) {
            const Y = base + i*.049*h;
            const ridge = `0 ${Y+i*.06*h} Q${w*.45} ${Y-(.252-i*.04)*h} ${w} ${Y-.08*h} V${h*1.4} H0`;
            const enamel = vertical([[0,light?p[70]:p[95]],[.008,p[70]],[.08,p[40]],[.35,p[17]],[.74,dark]]);
            layers += poly(ridge,enamel,.92);
          }
          s += art(layers);
          copy = version(.055,.118,.36) + tag(.945,.118,.48,end) +
            brand(.5,.317,Math.min(w*.71,u*1.36),mid) +
            model(.5,.51,.82,.107,mid,540) + title(.5,.638,.87,.058,mid);
          break;
        }
        case 'Velocity': {
          // Tapered streaks travel along the angle of the wordmark.
          const field = paint([[0,glow,0],[.55,p[40]],[.86,main],[1,p[95]]]);
          let streaks = '';
          for (let i=0;i<49;i++) {
            const k = (i*37%53)/53, t = u*(i%7===0 ? .084 : .003+.019*k);
            const X = x+u*(k-.9), Y = y+u*(i/40-.54);
            const edge = Y-(w-X)*SLANT;
            streaks += poly(`${X} ${Y} L${w} ${edge-t} v${t*1.6}`,field,.32+.6*k);
          }
          s += art(streaks) + halo(x,y,u*.77,p[50],.55);
          if (wide) copy = mast(.055,.148) + tag(.057,.351,.4) +
            model(.05,.53,.46,.217,'start',850) + title(.056,.736,.45,.075);
          break;
        }
        case 'Silk': {

          s += K.wash([[0,dark,.93],[.327,dark,.8],[.612,dark,0]],!wide);
          if (wide) copy = mast(.061,.164,.58) + model(.057,.467,.47,.18,'start',550) +
            title(.061,.649,.465,.073) + tag(.061,.824,.43);
          break;
        }
        case 'Control': {
          // The site's UI concepts are screen captures, kept separate from product photography.
          const W = wide ? Math.min(w*.192,h*.47) : Math.min(w*.29,h*.201);
          const H = W*1688/780;
          let gallery = '';
          for (const [i,key] of (wide ? ['home','quick-settings','settings'] : ['style','lock','notifications']).entries()) {
            const X = x+(i-1.5)*W*1.065, Y = y-H*(i===1 ? (wide ? .565 : .524) : .39);
            gallery += `<g data-edit="picture">` + clip(box(X,Y,W,H,W*.093,'white'),
              `<image href="assets/images/concepts/${key}.webp" x="${X}" y="${Y}" width="${W}" height="${H}"/>`)+'</g>';
          }
          s += halo(x,y,w*.5,glow,.52);
          if (wide) {
            s += `<g transform="rotate(11 ${x} ${y})">${gallery}</g>` +
              K.wash([[0,dark,.98],[.353,dark,.98],[.51,dark,0]]);
            copy = mast(.052,.126,.45) + model(.05,.444,.358,.157) +
              title(.053,.59,.361,.064) + tag(.054,.702,.37) +
              label(.054*w,.895*h,w*.34,u*.031,'UI CONCEPT',main,K.caps);
          } else {
            s += gallery + K.wash([[0,dark],[.264,dark],[.37,dark,0],[.74,dark,0],[.822,dark],[1,dark]],true);
            copy = label(.5*w,.32*h,w*.54,u*.033,'UI CONCEPT',main,{...K.caps,a:mid});
          }
          break;
        }
        case 'Duality': {
          const face = vertical([[0,p[95]],[.56,p[80]],[1,p[50]]]);
          s += art(wide ? poly(`0 0H${w*.52+SLANT*h/2}L${w*.52-SLANT*h/2} ${h}H0`,face)
            : poly(`0 ${h*.412}L${w} ${h*.326}V${h*.727}L0 ${h*.812}`,face));
          if (wide) copy = brand(.947,.135,.59*u,end) + version(.945,.306,.366,end) +
            model(.946,.521,.396,.193,end,660) + title(.944,.70,.39,.069,end) + tag(.944,.874,.408,end);
          break;
        }
        case 'Radiance': {
          const fire = vertical([[0,glow,0],[.54,p[50],.53],[.94,p[87]],[1,p[98]]]);
          let beams = '';
          for (let i=0;i<31;i++) {
            const width = r*.069, X = x+(i-15.5)*width;
            const height = r*(1.14+.36*Math.cos(i*.41)+.29*Math.sin(i*.27));
            beams += box(X,y+h*(wide ? .38 : .203)-height,width*.94,height,0,fire);
          }
          s += halo(x,y+r*.61,r*1.54,glow,.7) + art(beams) +
            box(0,y+h*(wide ? .38 : .203),w,h,0,vertical([[0,p[60],.44],[.087,dark]]));
          if (wide) copy = brand(.274,.179,.73*u,mid) + version(.274,.341,.35,mid) +
            model(.274,.515,.424,.154,mid,600) + title(.274,.671,.43,.061,mid) + tag(.274,.79,.41,mid);
          break;
        }
        case 'Monochrome': {
          const W = wide ? w*.42 : Math.min(w*.77,h*.36/.574), k = W/MONO.mark.w;
          const relief = vertical([[0,'#fff'],[.43,'#b2b3bb'],[.55,'#67676f'],[1,'#1e1f24']]);
          s += halo(x,y,r*1.2,'#a1a4b4',.38);
          let depth = '';
          for (let i=9;i>0;i--) depth += `<path transform="translate(${x-W/2-i*u*.007} ${y-65*k+i*u*.007}) scale(${k})" fill-rule="evenodd" fill="${i%2?'#141418':'#676771'}" d="${MONO.mark.path}"/>`;
          s += art(depth) + seal(x-W/2,y,W,'mark',relief);
          if (wide) copy = mast(.056,.132,.455) + model(.052,.411,.424,.191,'start',820) +
            title(.056,.582,.42,.064) + tag(.056,.883,.417);
          break;
        }
        case 'Violet eclipse': {
          const R = Math.min(r*.915,u*.49,wide ? h : h*.211);
          const corona = paint([[0,glow,0],[.52,p[40],.28],[.634,p[60],.81],[.667,p[95]],[.689,p[70],.9],[.758,p[50],.5],[1,p[40],0]],false,true);
          s += art(circ(x,y,R*1.5,corona)+circ(x,y+R*.025,R,vertical([[0,p[20]],[.62,'#070611'],[1,p[12]]]))) +
            halo(x-R*.54,y-R*.82,R*.48,p[95],.94);
          if (wide) copy = brand(.062,.176,.655*u) + version(.063,.322,.39) +
            model(.056,.534,.43,.191,'start',580) + title(.061,.713,.426,.062) + tag(.062,.839,.417);
          break;
        }
      }
      if (name !== 'Genesis' && !wide) {
        s += K.wash([[0,dark,.81],[.23,dark,.63],[.362,dark,0],[.766,dark,0],[.86,dark,.89],[1,dark]],true);
        copy += mast(.066,.097,.51) + model(.06,.222,.88,.151) +
          title(.065,.856,.865,.063) + tag(.066,.943,.86);
      }
      if (product) {
        const f = frame({x,y,H:wide?h*.76:h*.406,W:wide?w*.364:w*.68});
        if (K.hasPhone) s += handset(f,{mirror:wide && name==='Radiance' ? .3 : 0,light:.19});
        else {
          const W = Math.min(f.w,f.h*1.18);
          s += chrome ? logo('mark',x-W/2,y-lh('mark',W)/2,W,K.R,S.logo) : seal(x-W/2,y,W,'mark',ink);
        }
      }
      return K.done(s+copy);
    };
  }
})();
