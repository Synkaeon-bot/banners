// Full-bleed scene posters. Position the type around the subject of each photograph.
// Coordinates are fractions of the canvas. Type sizes use the shorter design unit.
(() => {
  const left = 'start', right = 'end', mid = 'middle';
  const posters = {
    Moonrise({brand, model, title, tag}) {
      return brand(.058,.142,.56) + model(.055,.493,.49,.205,540,.016) +
        title(.058,.675,.48,.077) + tag(.058,.79,.47);
    },
    'Spiral galaxy'({brand, model, title, tag}) {
      return brand(.946,.15,.54,right) + model(.945,.565,.46,.254,850,-.012,right) +
        title(.945,.758,.49,.081,right) + tag(.945,.866,.45,right);
    },
    Singularity({brand, model, title, tag}) {
      return brand(.052,.148,.57) + tag(.054,.305,.425) +
        model(.049,.454,.43,.225,850,-.012) + title(.053,.824,.49,.082);
    },
    'Polar night'({brand, model, title, tag}) {
      return brand(.056,.14,.49) + tag(.058,.259,.44) +
        model(.5,.767,.89,.155,560,.13,mid) + title(.5,.903,.83,.059,mid);
    },
    'First light'({brand, model, title, tag}) {
      return brand(.272,.214,.58,mid) + model(.272,.441,.455,.195,700,-.018,mid) +
        title(.272,.622,.46,.072,mid) + tag(.272,.762,.45,mid);
    },
    'Deep field'({brand, model, title, tag}) {
      return brand(.052,.131,.46) + model(.05,.338,.43,.191,700,-.042) +
        title(.053,.758,.44,.068) + tag(.053,.863,.432);
    },
    Aurora({brand, model, title, tag}) {
      return brand(.744,.258,.5,mid) + tag(.744,.399,.428,mid) +
        model(.744,.566,.42,.187,530,.038,mid) + title(.744,.73,.428,.073,mid);
    },
    Silverline({brand, model, title, tag}) {
      return brand(.052,.143,.52) + model(.05,.475,.49,.212,700,.008) +
        title(.053,.66,.47,.074) + tag(.053,.862,.45);
    },
    Obsidian({brand, model, title, tag}) {
      return brand(.058,.173,.61) + title(.06,.392,.47,.076) +
        model(.054,.573,.456,.217,870,-.013) + tag(.06,.835,.45);
    },
    Horizon({brand, model, title, tag}) {
      return brand(.5,.122,.49,mid) + model(.5,.317,.88,.161,600,.075,mid) +
        title(.054,.868,.51,.071) + tag(.946,.868,.33,right);
    },
    'Liquid alloy'({brand, model, title, tag}) {
      return brand(.943,.221,.513,right) + model(.944,.47,.392,.184,700,-.04,right) +
        title(.943,.634,.387,.066,right) + tag(.943,.757,.39,right);
    },
    Starlanes({brand, model, title, tag}) {
      return brand(.051,.133,.56) + model(.048,.407,.46,.207,700,-.036) +
        tag(.053,.572,.425) + title(.053,.856,.48,.076);
    },
  };

  EDITIONS.Horizon[0] = 'limb';
  EDITIONS.Silverline[0] = 'fold';
  for (const [name, compose] of Object.entries(posters)) {
    LAYOUT[name] = S => {
      const key = EDITIONS[name][0], K = heroKit(S,key,false);
      if (K.hasPhone) return HEROES.titan(S,key,false);
      const {w,h,u,wide,light,deep,ink,soft,main,R,d} = K;
      const flip = wide && ['Spiral galaxy','Liquid alloy','Aurora'].includes(name);
      const panoramic = name === 'Horizon' || name === 'Polar night';
      const zoom = name === 'Aurora' && K.key === 'polar' ? (wide ? 1.52 : 1.18) : 1;
      let scene = K.scene(wide ? .735 : .5, zoom > 1 ? (wide ? .78 : .55) : .5, zoom, light ? 'opacity=".78"' : '');
      if (flip && K.key !== 'own') scene = `<g transform="translate(${w} 0) scale(-1 1)">${scene}</g>`;
      let s = box(0,0,w,h,0,deep) + scene + K.grade(.25);
      if (!wide) {
        s += K.wash([[0,deep,.98],[.21,deep,.88],[.4,deep,0],[.63,deep,0],[.82,deep,.9],[1,deep]],true);
        const a = ['Moonrise','Deep field','Obsidian','Starlanes'].includes(name) ? left : mid;
        return K.done(s + head(K,h*.293,{a,x:w*(a === left ? .07 : .5)}) + footer(K,.823,.92,a));
      }
      if (panoramic) {
        const horizon = name === 'Horizon';
        s += K.wash([[0,deep,.95],[horizon ? .33 : .1,deep,horizon ? .77 : .25],[horizon ? .51 : .37,deep,0],
          [.64,deep,0],[.8,deep,.86],[1,deep,.98]],true);
      }
      if (name !== 'Horizon') {
        const stops = [[0,deep,.92],[.28,deep,light ? .9 : .65],[.47,deep,light ? .76 : .38],[.64,deep,0]];
        s += K.wash(flip ? stops.reverse().map(([p,c,o])=>[1-p,c,o]) : stops);
      }
      const steel = ['Liquid alloy','Silverline'].includes(name);
      const finish = light ? ink : K.paint(steel ?
        [[0,'#fff'],[.44,R.p[95]],[.54,R.p[80]],[.59,'#fff'],[1,R.p[80]]] :
        [[0,'#fff'],[.42,'#fff'],[1,R.p[80]]],true);
      const brand = (x,y,size,a=left) => {
        const lw = size*u, gap = u*.038;
        const room = Math.min(.47*w-lw-gap,measure(K.v,{wg:640,ls:-.024})*u*.094);
        const span = lw + (K.v ? gap+room : 0);
        const start = x*w - (a===mid ? span/2 : a===right ? span : 0);
        return K.mono(start,h*y,lw) + releaseMark(K,start+lw+gap,h*y,room,u*.09);
      };
      const model = (x,y,width,size,wg,ls,a=left) =>
        label(x*w,y*h,width*w,size*u,firstDevice(d),finish,{wg,ls,a},1,.17);
      const title = (x,y,width,size,a=left) =>
        label(x*w,y*h,width*w,size*u,K.title,main,{wg:620,ls:-.018,a},1,.31);
      const tag = (x,y,width,a=left) =>
        label(x*w,y*h,width*w,.05*u,clean(d.tag),soft,{wg:480,ls:.02,a},1,.3);
      return K.done(s + compose({brand,model,title,tag}));
    };
  }
})();
