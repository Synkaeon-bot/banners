// Full-bleed scene posters. Position the type around the subject of each photograph.
// Coordinates are fractions of the canvas. Type sizes use the shorter design unit.
(() => {
  const left = 'start', right = 'end', mid = 'middle';
  const posters = {
    Moonrise({brand, model, title, tag}) {
      return brand(.058,.142,.56) + model(.055,.493,.49,.198,450,-.046) +
        title(.058,.675,.48,.077) + tag(.058,.79,.47);
    },
    'Spiral galaxy'({brand, model, title, tag}) {
      return brand(.946,.15,.54,right) + model(.945,.565,.46,.254,850,-.012,right) +
        title(.945,.758,.49,.081,right) + tag(.945,.866,.45,right);
    },
    Singularity({brand, model, title, tag}) {
      return brand(.052,.148,.57) + tag(.054,.305,.425) +
        model(.049,.454,.443,.225,870,-.011) + title(.053,.824,.49,.082);
    },
    'Polar night'({brand, model, title, tag}) {
      return brand(.056,.14,.49) + tag(.058,.259,.44) +
        model(.5,.767,.89,.148,470,.151,mid) + title(.5,.903,.83,.059,mid);
    },
    'First light'({brand, model, title, tag}) {
      return brand(.272,.214,.58,mid) + model(.272,.441,.455,.186,650,-.031,mid) +
        title(.272,.622,.46,.072,mid) + tag(.272,.762,.45,mid);
    },
    'Deep field'({brand, model, title, tag}) {
      return brand(.052,.131,.46) + model(.05,.338,.43,.185,740,-.031) +
        title(.053,.758,.44,.068) + tag(.053,.863,.432);
    },
    Aurora({brand, model, title, tag}) {
      return brand(.744,.258,.5,mid) + tag(.744,.399,.428,mid) +
        model(.744,.566,.42,.177,500,.056,mid) + title(.744,.73,.428,.073,mid);
    },
    Silverline({brand, model, title, tag}) {
      return brand(.052,.143,.52) + model(.05,.475,.478,.206,700,.049) +
        title(.053,.66,.47,.074) + tag(.053,.862,.45);
    },
    Obsidian({brand, model, title, tag}) {
      return brand(.058,.173,.61) + title(.06,.392,.47,.076) +
        model(.054,.573,.456,.221,900,-.004) + tag(.06,.835,.45);
    },
    Horizon({brand, model, title, tag}) {
      return brand(.5,.122,.49,mid) + model(.5,.317,.88,.162,530,.117,mid) +
        title(.054,.868,.51,.071) + tag(.946,.868,.33,right);
    },
    'Liquid alloy'({brand, model, title, tag}) {
      return brand(.943,.221,.513,right) + model(.944,.47,.392,.158,540,.016,right) +
        title(.943,.634,.387,.066,right) + tag(.943,.757,.39,right);
    },
    Starlanes({brand, model, title, tag}) {
      return brand(.051,.133,.56) + model(.048,.407,.46,.207,700,-.036) +
        tag(.053,.572,.425) + title(.053,.856,.48,.076);
    },
  };

  // Portraits use the centre of the scene as negative space. Each row specifies
  // the anchor and vertical position of brand, device, headline and system,
  // followed by the device type size, weight, tracking and wordmark width.
  const portraits = {
    Moonrise:        [left,.093, left,.246, left,.819, left,.918, .158,460,-.043,.52],
    'Spiral galaxy': [right,.102, right,.783, right,.912, right,.209, .177,850,-.025,.61],
    Singularity:     [mid,.104, mid,.246, mid,.816, mid,.921, .178,850,-.018,.54],
    'Polar night':   [left,.102, mid,.786, mid,.918, left,.215, .143,460,.105,.49],
    'First light':   [mid,.096, mid,.761, mid,.863, mid,.94, .137,610,-.048,.58],
    'Deep field':    [left,.094, left,.232, left,.851, right,.939, .162,720,-.045,.45],
    Aurora:          [right,.105, right,.255, mid,.813, mid,.912, .141,480,.061,.51],
    Silverline:      [left,.101, left,.757, left,.871, right,.215, .191,700,-.036,.57],
    Obsidian:        [left,.104, left,.805, left,.672, left,.935, .195,880,-.007,.61],
    Horizon:         [mid,.094, mid,.245, left,.817, left,.914, .155,530,.069,.5],
    'Liquid alloy':  [mid,.105, right,.783, right,.907, mid,.213, .158,700,-.046,.59],
    Starlanes:       [left,.093, left,.24, left,.9, left,.344, .156,740,-.031,.47],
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
      // The comet sits much further left on its plate than the standard scene anchor.
      const focus = {drift:.573, alpine:.693, relay:.803, accretion:.714, limb:.813, quasar:.78};
      const target = K.key === 'alpine' ? .54 : K.key === 'drift' ? .29 : .5;
      const anchor = target + (.735 - (focus[K.key] ?? .735))*2*h*zoom/w;
      let scene = K.scene(wide ? .735 : anchor, zoom > 1 ? (wide ? .78 : .55) : .5, zoom, light ? 'opacity=".78"' : '');
      if (flip && K.key !== 'own') scene = `<g transform="translate(${w} 0) scale(-1 1)">${scene}</g>`;
      let s = box(0,0,w,h,0,deep) + scene + K.grade(.25);
      if (wide && panoramic) {
        const horizon = name === 'Horizon';
        s += K.wash([[0,deep,.95],[horizon ? .33 : .23,deep,horizon ? .77 : .82],[horizon ? .51 : .37,deep,0],
          [horizon ? .64 : .57,deep,0],[horizon ? .8 : .72,deep,.86],[1,deep,.98]],true);
      }
      if (wide && !panoramic) {
        const stops = [[0,deep,.92],[.28,deep,light ? .9 : .65],[.47,deep,light ? .76 : .38],[.64,deep,0]];
        s += K.wash(flip ? stops.reverse().map(([p,c,o])=>[1-p,c,o]) : stops);
      }
      const steel = ['Liquid alloy','Silverline'].includes(name);
      const finish = light || ['Moonrise','Deep field','Horizon'].includes(name) ? ink : K.paint(steel ?
        [[0,'#fff'],[.44,R.p[95]],[.54,R.p[80]],[.59,'#fff'],[1,R.p[80]]] :
        [[0,'#fff'],[.42,'#fff'],[1,R.p[80]]],true);
      const brand = (x,y,size,a=left) => {
        const lw = size*u, gap = u*.038;
        const room = Math.min((wide ? .47 : .86)*w-lw-gap,measure(K.v,{wg:640,ls:-.024})*u*(wide ? .094 : .077));
        const span = lw + (K.v ? gap+room : 0);
        const start = x*w - (a===mid ? span/2 : a===right ? span : 0);
        return K.mono(start,h*y,lw) + releaseMark(K,start+lw+gap,h*y,room,u*(wide ? .09 : .074));
      };
      const model = (x,y,width,size,wg,ls,a=left) =>
        label(x*w,y*h,width*w,size*u,firstDevice(d),finish,{wg,ls,a},1,.17);
      const title = (x,y,width,size,a=left) =>
        label(x*w,y*h,width*w,size*u,K.title,main,{wg:620,ls:-.018,a},1,.31);
      const tag = (x,y,width,a=left) =>
        label(x*w,y*h,width*w,.05*u,clean(d.tag),soft,{wg:480,ls:.02,a},1,.3);
      if (!wide) {
        const [b,by,m,my,t,ty,g,gy,z,wg,ls,lw] = portraits[name];
        const x = a => a===mid ? .5 : a===left ? .065 : .935;
        // Position the fades just outside the closest caption on each side.
        const edges = [by,my,ty,gy];
        const top = Math.max(...edges.filter(y=>y<.5))+.035;
        const bottom = Math.min(...edges.filter(y=>y>.5))-.05;
        s += K.wash([[0,deep,.97],[top,deep,.79],[top+.11,deep,0],
          [bottom-.11,deep,0],[bottom,deep,.85],[1,deep,.99]],true);
        return K.done(s + brand(x(b),by,lw,b) + model(x(m),my,.87,z,wg,ls,m) +
          title(x(t),ty,.86,.064,t) + tag(x(g),gy,.86,g));
      }
      if (name === 'Silverline') {
        const chrome = K.paint([[0,R.p[60]],[.32,ink],[1,R.p[70],0]]);
        s += box(w*.053,h*.758,w*.414,u*.004,0,chrome);
      }
      if (name === 'Deep field') {
        // A small instrument scale in the empty sky, keyed to the telescope.
        let ticks = '';
        for (let i=0;i<25;i++) {
          const H = u*(i%6===0 ? .028 : .011);
          ticks += box(w*.054+i*u*.014,h*.624-H,u*.002,H,0,main);
        }
        s += `<g data-edit="shape">${ticks}</g>`;
      }
      return K.done(s + compose({brand,model,title,tag}));
    };
  }
})();
