(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e={1:`h264`,2:`vp8`,3:`vp9`,4:`av1`,5:`h265`},t={jpeg:`jpeg`,h264enc:`h264`,h265enc:`h265`,vp8enc:`vp8`,vp9enc:`vp9`,av1enc:`av1`},n=t=>e[t>>4]||`h264`,r=e=>(e&15)==1,i=e=>t[e]||`h264`,a=e=>e===`h264`||e===`h265`||e===`vp9`,o=e=>e===`h264`||e===`h265`||e===`vp9`||e===`av1`,s=e=>{let t=[],n=e.length,r=-1;for(let i=0;i+2<n;i++)if(e[i]===0&&e[i+1]===0&&e[i+2]===1){if(r>=0){let n=i;for(;n>r&&e[n-1]===0;)n--;n>r&&t.push(e.subarray(r,n))}r=i+3,i+=2}return r>=0&&r<n&&t.push(e.subarray(r,n)),t},c=(e,t,n,r=!1)=>{let i=[],a=0;for(let o=t;o<e.length&&i.length<n;o++){let t=e[o];!r&&a>=2&&t===3?a=0:(a=t===0?a+1:0,i.push(t))}let o=0;return{u:e=>{let t=0;for(let n=0;n<e;n++){let e=i[o>>3],n=e===void 0?0:e>>7-(o&7)&1;t=t*2+n,o++}return t},skip:e=>{o+=e}}},l=e=>{if(!e||e.length<5)return null;let t=e=>e.toString(16).toUpperCase().padStart(2,`0`);for(let n of s(e))if(!(n[0]&128)&&(n[0]&31)==7)return n.length<4?null:`avc1.${t(n[1])}${t(n[2])}${t(n[3])}`;return null},u=e=>{if(!e||e.length<5)return null;for(let t of s(e)){if((t[0]>>1&63)!=33||t.length<16)continue;let e=c(t,2,32);e.skip(8);let n=e.u(2),r=e.u(1),i=e.u(5),a=0;for(let t=0;t<32;t++)a|=e.u(1)<<t;let o=[];for(let t=0;t<6;t++)o.push(e.u(8));let s=e.u(8);for(;o.length>1&&o[o.length-1]===0;)o.pop();let l=[``,`A`,`B`,`C`][n],u=(a>>>0).toString(16).toUpperCase(),d=o.map(e=>e.toString(16).toUpperCase()).join(`.`);return`hev1.${l}${i}.${u}.${r?`H`:`L`}${s}.${d}`}return null},d=e=>{if(!e||e.length<2)return null;let t=0;for(;t<e.length;){let n=e[t],r=n>>3&15,i=!!(n&4),a=!!(n&2),o=t+1+ +!!i,s=e.length-o;if(a){s=0;let t=0;for(;;){if(o>=e.length||t>28)return null;let n=e[o++];if(s+=(n&127)*2**t,!(n&128))break;t+=7}}if(r===1){let t=c(e,o,s,!0),n=t.u(3);t.skip(1);let r=t.u(1),i,a=0;if(r)i=t.u(5);else{let e=t.u(1),n=0,r=0;if(e){if(t.skip(64),t.u(1)){let e=0;for(;t.u(1)===0&&e<32;)e++;t.skip(e)}n=t.u(1),n&&(r=t.u(5)+1,t.skip(42))}let o=t.u(1),s=t.u(5)+1;for(let e=0;e<s;e++){t.skip(12);let s=t.u(5),c=s>7?t.u(1):0;e===0&&(i=s,a=c),n&&t.u(1)&&t.skip(r*2+1),o&&t.u(1)&&t.skip(4)}}let l=t.u(4)+1,u=t.u(4)+1;if(t.skip(l+u),r)t.skip(3);else{t.u(1)&&t.skip(7),t.skip(7);let e=t.u(1);e&&t.skip(2),(t.u(1)?2:t.u(1))>0&&!t.u(1)&&t.skip(1),e&&t.skip(3)}t.skip(3);let d=t.u(1)?n===2&&t.u(1)?12:10:8;return`av01.${n}.${String(i).padStart(2,`0`)}${a?`H`:`M`}.${String(d).padStart(2,`0`)}`}t=o+s}return null},f=e=>{if(!e||e.length<1)return 0;let t=e[0];return t>>5&1|(t>>4&1)<<1},p=e=>{let t=f(e);if(t<2||!e||e.length<5)return 8;let n=c(e,0,8);return n.skip(t===3?5:4),n.u(1)||n.u(1)?10:(n.skip(26),n.u(1)?12:10)},m=(e,t,n)=>{let r=e*t,i=r*(n>0?n:60);for(let[e,t,n]of[[`10`,829440,36864],[`11`,2764800,73728],[`20`,4608e3,122880],[`21`,9216e3,245760],[`30`,20736e3,552960],[`31`,36864e3,983040],[`40`,83558400,2228224],[`41`,160432128,2228224],[`50`,311951360,8912896],[`51`,588251136,8912896],[`52`,1176502272,8912896],[`60`,1176502272,35651584],[`61`,2353004544,35651584],[`62`,4706009088,35651584]])if(i<=t&&r<=n)return e;return`62`},h=(e,t,n)=>{let r=e*t,i=r*(n>0?n:60);for(let[n,a,o,s,c]of[[8,2359296,6144,3456,70778880],[9,2359296,6144,3456,141557760],[12,8912896,8192,4352,267386880],[13,8912896,8192,4352,534773760],[14,8912896,8192,4352,1069547520],[15,8912896,8192,4352,1069547520],[16,35651584,16384,8704,1069547520],[17,35651584,16384,8704,2139095040],[18,35651584,16384,8704,4278190080],[19,35651584,16384,8704,4278190080]])if(r<=a&&e<=o&&t<=s&&i<=c)return n;return 19},g=(e,t,n)=>{let r=Math.ceil(e/16)*Math.ceil(t/16),i=r*Math.max(n>0?n:60,60);for(let[e,t,n]of[[41,8192,245760],[42,8704,522240],[50,22080,589824],[51,36864,983040],[52,36864,2073600],[60,139264,4177920],[61,139264,8355840],[62,139264,16711680]])if(r<=t&&i<=n)return e.toString(16).toUpperCase().padStart(2,`0`);return`3E`},_=(e,t,n,r,i)=>i?`avc1.${n?`F400`:`6400`}${g(e,t,r)}`:`avc1.42E01E`,ee=(e,t,n,r,i,a,o)=>{switch(e){case`h265`:return t&&u(t)||(a?`hev1.4.10.L153.9E.8`:`hev1.1.6.L153.B0`);case`vp8`:return`vp8`;case`vp9`:return`vp09.0${t?f(t):0}.${m(n,r,i)}.${String(t?p(t):8).padStart(2,`0`)}`;case`av1`:return t&&d(t)||`av01.0.${String(h(n,r,i)).padStart(2,`0`)}M.08`;default:return t&&l(t)||_(n,r,a,i,o)}},te=(e,t=!1)=>{let n=e===`vp8`;return{primaries:`bt709`,transfer:`bt709`,matrix:n?`smpte170m`:`bt709`,fullRange:!n&&!!t}},v=`AAAAAWdCwArd7ARAAAADAEAAAA8DxIngAAAAAWjOD8gAAAABZYiEOiYoDg==`,ne=e=>{let t=null,n=null;for(let r of s(e)){let e=r[0]&31;e===7&&!t?t=r:e===8&&!n&&(n=r)}if(!t||!n)return null;let r=new Uint8Array(11+t.length+n.length);return r.set([1,t[1],t[2],t[3],255,225,t.length>>8,t.length&255],0),r.set(t,8),r.set([1,n.length>>8,n.length&255],8+t.length),r.set(n,11+t.length),r},re=e=>{let t=s(e).filter(e=>{let t=e[0]&31;return t!==7&&t!==8&&t!==9}),n=0;for(let e of t)n+=4+e.length;let r=new Uint8Array(n),i=0;for(let e of t)r[i]=e.length>>>24,r[i+1]=e.length>>>16&255,r[i+2]=e.length>>>8&255,r[i+3]=e.length&255,r.set(e,i+4),i+=4+e.length;return r},ie=(e,t)=>{if(!e||!t)return!e&&!t;if(e.length!==t.length)return!1;for(let n=0;n<e.length;n++)if(e[n]!==t[n])return!1;return!0},ae={h264:`avc1.42E01E`,h265:`hev1.1.6.L93.B0`,vp8:`vp8`,vp9:`vp09.00.31.08`,av1:`av01.0.05M.08`},y={h264:`AAAAAWduAA2mzZQUH7ARAAADAAEAAAMAPA8UKZYAAAABaOvjyyLAAAABZYiEADf//vbw/gNCUJcRzeidMx+/Fbi6NDe9zgACrU8Qb7gsE2lPYBBAAAGfEd0SuCykEBAvSus=`,h264444:`AAAAAWf0AA2Q2bKCg/YCIAAAAwAgAAAHgeKFMsAAAAABaOvjxEhEAAABZYiEADf//vaH+A0Lun/9P+C6zp85f52wAAq0QAbCNhAp8AAAAwAAAwAAAwACNw==`,h265:`AAAAAUABDAH//wIgAAADAJAAAAMAAAMAPJWYCQAAAAFCAQECIAAAAwCQAAADAAADADygCggPE2WVmkkyvAWgIAAAAwAgAAADA8EAAAABRAHBcrQiQAAAASgBrwhg+Snjmyr/oamsIyBbC7MwAAADAAADAAADAAADAAADAPSA`,h265444:`AAAAAUABDAH//wQIAAADAJwIAAADAAA8lZgJAAAAAUIBAQQIAAADAJwIAAADAAA8kAFBAeJssrNJJleAtAQAAAMABAAAAwB4IAAAAAFEAcFyhgxCJAAAASgBrwhg+Snjmyr/oamsIyBbC7MwAAADAAADAAADAAADAAADAPSA`,vp9:`kkmDQgAJ+Ad7ABwSDgxJAAAYYAAAZzaRO7i1N12+muU5wAA=`,vp9444:`sSTBoQAAn4B3sAHBIODEkAABgGAAAGc2kOnpLRNlZkoaQGA=`,av1:`EgAKCwAAAAQ8/7xq+cBAMhcQAJEAhBAggIAAAgF1u6aQC9g5Dyf14A==`},b={h264:`avc1.F4001E`,h265:`hev1.4.10.L93.9E.8`,vp9:`vp09.01.10.08.03`};function x(e){return typeof e==`object`&&!!e}function oe(e){return x(e)?e:{}}function se(e,t){return t.find(t=>t===e)}function ce(e){return typeof e==`string`?e:void 0}function le(e){return typeof e==`number`&&Number.isFinite(e)?e:void 0}function ue(e){return x(e)?ce(e.message):void 0}function de(e){return ue(e)??String(e)}function fe(e){return e instanceof Error?e:Error(de(e))}function pe(e){return e instanceof Error?e.name:x(e)?ce(e.name):void 0}function me(e,t){return e instanceof t?e:null}function S(e){return x(e)&&typeof e.nodeType==`number`}function C(e){return S(e)?e:null}function w(e){return x(e)&&x(e.classList)&&`parentElement`in e}function he(e,t){return x(e)&&typeof e.tagName==`string`&&e.tagName.toLowerCase()===t}function ge(e,t){let n=document.getElementById(e);return he(n,t)?n:null}function T(e){"@babel/helpers - typeof";return T=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},T(e)}function _e(e,t){if(T(e)!=`object`||!e)return e;var n=e[Symbol.toPrimitive];if(n!==void 0){var r=n.call(e,t||`default`);if(T(r)!=`object`)return r;throw TypeError(`@@toPrimitive must return a primitive value.`)}return(t===`string`?String:Number)(e)}function ve(e){var t=_e(e,`string`);return T(t)==`symbol`?t:t+``}function E(e,t,n){return(t=ve(t))in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}var ye=class{constructor(...e){E(this,`items`,[]),this.enqueue(...e)}enqueue(...e){e.forEach(e=>this.items.push(e))}dequeue(e=1){return this.items.splice(0,e)[0]}size(){return this.items.length}isEmpty(){return this.items.length===0}toArray(){return[...this.items]}remove(e){let t=this.items.indexOf(e);this.items.splice(t,1)}find(e){return this.items.indexOf(e)!=-1}clear(){this.items.length=0}},be={websockets:`WebSockets`,webrtc:`WebRTC`,h264enc:`H.264`,h265enc:`H.265`,vp8enc:`VP8`,vp9enc:`VP9`,av1enc:`AV1`,jpeg:`JPEG (Striped)`,cbr:`CBR (Constant Bitrate)`,crf:`CRF (Constant Quality)`,auto:`Auto`,h264:`H.264`,h265:`H.265`,vp8:`VP8`,vp9:`VP9`,av1:`AV1`,mjpeg:`MJPEG`},xe=e=>be[e]??e,Se=1e4;async function Ce(e,t,n){if(typeof VideoDecoder>`u`)return!1;for(let r of[void 0,`prefer-software`])try{let i={codec:e,codedWidth:t,codedHeight:n};r&&(i.hardwareAcceleration=r);let a=await Promise.race([VideoDecoder.isConfigSupported(i),new Promise(e=>setTimeout(e,Se))]);if(a&&a.supported)return!0;if(a===void 0)return null}catch{}return!1}var D=null;(async()=>{let e={};for(let[t,n]of Object.entries(ae))e[t]=await Ce(n,1280,720);return D=e,e})();async function O(e,t){let n=0,r=!1,i,a=null;try{a=new VideoDecoder({output:e=>{n++,e.close()},error:()=>{}}),a.configure({codec:`avc1.42000A`,codedWidth:16,codedHeight:16,optimizeForLatency:!0}),a.decode(new EncodedVideoChunk({type:`key`,timestamp:0,data:e})),await Promise.race([a.flush(),new Promise(e=>{i=setTimeout(()=>{r=!0,e()},t)})])}catch{}clearTimeout(i);try{a&&a.state!==`closed`&&a.close()}catch{}return n>0||r?`annexb`:`avcc`}var we=`annexb`,k=5e3,Te=(async()=>{if(typeof VideoDecoder>`u`)return`annexb`;let e=`const probeH264Framing = ${O.toString()};
    self.onmessage = async (e) => {
        self.postMessage(await probeH264Framing(new Uint8Array(e.data), ${k}));
    };`,t=()=>Uint8Array.from(atob(v),e=>e.charCodeAt(0)),n=await new Promise(n=>{let r=null,i=null,a=e=>{if(n(e),r)try{r.terminate()}catch{}},o=setTimeout(()=>a(`annexb`),k);try{i=URL.createObjectURL(new Blob([e],{type:`text/javascript`})),r=new Worker(i),r.onmessage=e=>{clearTimeout(o),a(String(e.data))},r.onerror=()=>{clearTimeout(o),a(null)};let n=t();r.postMessage(n.buffer,[n.buffer])}catch{clearTimeout(o),a(null)}finally{i&&URL.revokeObjectURL(i)}})??await O(t(),k);return we=n,n})(),A=()=>we,j=e=>e===`jpeg`?!0:typeof VideoDecoder>`u`?!1:D===null||D[i(e)]!==!1,M={h264enc:`video/h264`,h265enc:`video/h265`,vp8enc:`video/vp8`,vp9enc:`video/vp9`,av1enc:`video/av1`},Ee=e=>{let t=M[e];if(!t)return!1;try{let e=RTCRtpReceiver.getCapabilities(`video`);return!e||!Array.isArray(e.codecs)||e.codecs.some(e=>typeof e.mimeType==`string`&&e.mimeType.toLowerCase()===t)}catch{return!0}},N={};function De(e=`h264`){let t=b[e];return t?(N[e]||(N[e]=Ce(t,320,240).then(t=>{let n=t===!0;return Oe[e]=n,n})),N[e]):Promise.resolve(!1)}var Oe={},ke=e=>Oe[e],Ae={},je={},Me=(e,t=!1)=>`${e}${t?`444`:``}`;function Ne(e,t=!1){let n=Me(e,t),r=y[n];return!r||typeof VideoDecoder>`u`?Promise.resolve(!1):(Ae[n]||(Ae[n]=(async()=>{let i=Uint8Array.from(atob(r),e=>e.charCodeAt(0)),a=0,o=null;try{o=new VideoDecoder({output:e=>{a++,e.close()},error:()=>{}}),o.configure({codec:ee(e,i,320,240,30,t,!0),codedWidth:320,codedHeight:240,optimizeForLatency:!0}),o.decode(new EncodedVideoChunk({type:`key`,timestamp:0,data:i})),await Promise.race([o.flush(),new Promise(e=>setTimeout(e,Se))])}catch{}try{o&&o.state!==`closed`&&o.close()}catch{}return je[n]=a>0,a>0})()),Ae[n])}var P=(e,t=!1)=>je[Me(e,t)];function Pe(){let e=window.location.pathname;return e.substring(0,e.lastIndexOf(`/`)+1).replace(/\/$/,``)}var Fe=5e3;async function Ie(e,t){try{let n=typeof AbortSignal.timeout==`function`?AbortSignal.timeout(Fe):void 0,r=await fetch(e,{cache:`no-store`,headers:t,signal:n});return[502,503,504].includes(r.status)?null:r}catch{return null}}async function Le(e){try{let t=typeof AbortSignal.timeout==`function`?AbortSignal.timeout(Fe):void 0,n=await fetch(window.location.href,{method:`HEAD`,cache:`no-store`,headers:e,signal:t});return n.ok?`${n.headers.get(`etag`)||``}|${n.headers.get(`last-modified`)||``}`:null}catch{return null}}function Re(){return typeof window>`u`?``:(window.location.origin+window.location.pathname).replace(/[^a-zA-Z0-9._-]/g,`_`)}function ze(){if(typeof navigator>`u`)return!1;let e=navigator.platform||navigator.userAgentData?.platform||``;return/^mac/i.test(e)&&(navigator.maxTouchPoints||0)<=1}function Be(){let e=`selkies_tab_id`;try{let t=window.sessionStorage.getItem(e);return t||(t=window.crypto&&window.crypto.randomUUID?window.crypto.randomUUID():`${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`,window.sessionStorage.setItem(e,t)),t}catch{return null}}var Ve=864e5;function He(e){return`${Re()}_cc_start${e&&e!==`primary`?`_${e}`:``}`}function Ue(e,t){if(!(!Number.isFinite(t)||t<=0))try{window.localStorage.setItem(He(e),JSON.stringify({kbps:Math.round(t),at:Date.now()}))}catch{}}function We(e){try{let t=JSON.parse(window.localStorage.getItem(He(e))||`null`);if(x(t)&&typeof t.kbps==`number`&&Number.isFinite(t.kbps)&&t.kbps>0&&typeof t.at==`number`&&Date.now()-t.at<Ve)return t.kbps}catch{}return null}function Ge(e){try{window.localStorage.removeItem(He(e))}catch{}}function Ke(e,t){return/AppleWebKit\//.test(e||``)&&!/Chrom(e|ium)\/|Edg\/|OPR\//.test(e||``)&&/^Linux/.test(t||``)}var qe=typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(pointer: coarse)`).matches;function Je(e){let t=e&&e.name;return t===`NotAllowedError`||t===`SecurityError`||t===`NotSupportedError`}var Ye=``;function Xe(){document.title=`Selkies`,fetch(`manifest.json`).then(e=>e.json()).then(e=>{e.name&&!Ye&&(document.title=e.name)}).catch(()=>{})}function Ze(e){let t=e.ui_title;t&&t.overridden&&t.value&&(Ye=String(t.value),document.title=Ye)}var Qe=e=>typeof e==`number`||typeof e==`string`;function $e(e){return x(e)&&typeof e.curdata==`string`&&Qe(e.hotx)&&Qe(e.hoty)&&Qe(e.handle)}function et(e){if(!x(e))return!1;let{displays:t,layouts:n,wayland:r,finger_scroll:i}=e;return(t===void 0||Array.isArray(t)&&t.every(e=>typeof e==`string`))&&(n==null||x(n))&&(r===void 0||typeof r==`boolean`)&&(i===void 0||typeof i==`boolean`)}function tt(e){return x(e)&&(e.iceServers===void 0||Array.isArray(e.iceServers))}var nt=[`pipeline`,`stream_info`,`stream_stats`,`latency_measurement`,`server_settings`,`display_settings`,`display_config_update`,`print_document`,`cursor`],rt=[`connection`,`system`,`cc_rate`,`ping`,`display_owner`,`page_visibility`],it=[`clipboard-msg`,`clipboard-msg-start`,`clipboard-msg-data`,`clipboard-msg-end`],at=[...nt,...rt,...it];function ot(e){if(!x(e)||typeof e.type!=`string`)return!1;let{type:t,data:n}=e;return t===`cursor`?n===null||x(n):nt.includes(t)?x(n):t===`ping`?!0:rt.includes(t)||it.some(e=>e===t)?n==null||x(n):!1}function st(e){return it.some(t=>t===e.type)}function F(e,t){return e.type===t}function ct(e,t){let n=e=>e.split(/(?=^m=)/m),r=n(e),i=n(t);if(r.length!==i.length)return t;for(let e=1;e<r.length;e++){let t=r[e];if(!t.startsWith(`m=audio`)||/^a=recvonly/m.test(t))continue;let n=t.match(/^a=rtpmap:(\d+) multiopus\//m);if(!n)continue;let a=n[1],o=RegExp(`^a=(rtpmap|fmtp|rtcp-fb):${a} `),s=t.split(/\r?\n/).filter(e=>o.test(e)),c=i[e].split(`\r
`),l=c[0].split(` `);if(l[1]===`0`||l.slice(3).includes(a))continue;c[0]=[...l.slice(0,3),a,...l.slice(3)].join(` `);let u=c.findIndex(e=>e.startsWith(`a=rtpmap:`));c.splice(u<0?c.length-1:u,0,...s),i[e]=c.join(`\r
`)}return i.join(``)}var lt=class{constructor(e,t,n){E(this,`signaling`,void 0),E(this,`element`,void 0),E(this,`peer_id`,void 0),E(this,`forceTurn`,void 0),E(this,`rtcPeerConfig`,void 0),E(this,`peerConnection`,void 0),E(this,`_micTransceiver`,void 0),E(this,`_micStream`,void 0),E(this,`_micPending`,void 0),E(this,`_webcamTransceiver`,void 0),E(this,`_webcamStream`,void 0),E(this,`_webcamPending`,void 0),E(this,`onstatus`,void 0),E(this,`ondebug`,void 0),E(this,`onerror`,void 0),E(this,`onconnectionstatechange`,void 0),E(this,`ondatachannelopen`,void 0),E(this,`ondatachannelclose`,void 0),E(this,`onstreaminfo`,void 0),E(this,`onlatencymeasurement`,void 0),E(this,`onplaystreamrequired`,void 0),E(this,`onclipboardcontent`,void 0),E(this,`onsystemaction`,void 0),E(this,`oncursorchange`,void 0),E(this,`cursor_cache`,void 0),E(this,`onstreamstats`,void 0),E(this,`onconnection`,void 0),E(this,`_connected`,void 0),E(this,`_send_channel`,void 0),E(this,`_motion_channel`,void 0),E(this,`_gzTx`,void 0),E(this,`_sendQueue`,void 0),E(this,`_recvQueue`,void 0),E(this,`input`,void 0),E(this,`clipboardcontent`,void 0),E(this,`onserversettings`,void 0),E(this,`ondisplaysettings`,void 0),E(this,`ondisplayowner`,void 0),E(this,`onpagevisibility`,void 0),E(this,`ondisplayconfig`,void 0),E(this,`onprintdocument`,void 0),E(this,`onccrate`,void 0),E(this,`streams`,void 0),this.signaling=e,this.element=t,this.peer_id=n,this.forceTurn=!1,this.rtcPeerConfig={lifetimeDuration:`86400s`,iceServers:[{urls:[`stun:stun.l.google.com:19302`]}],blockStatus:`NOT_BLOCKED`,iceTransportPolicy:`all`},this.peerConnection=null,this._micTransceiver=null,this._micStream=null,this._micPending=null,this._webcamTransceiver=null,this._webcamStream=null,this._webcamPending=null,this.onstatus=null,this.ondebug=null,this.onerror=null,this.onconnectionstatechange=null,this.ondatachannelopen=null,this.ondatachannelclose=null,this.onstreaminfo=null,this.onlatencymeasurement=null,this.onplaystreamrequired=null,this.onclipboardcontent=null,this.onsystemaction=null,this.oncursorchange=null,this.cursor_cache=new Map,this.onstreamstats=null,this.onconnection=null,this.signaling.onsdp=this._onSDP.bind(this),this.signaling.onice=this._onSignalingICE.bind(this),this._connected=!1,this._send_channel=null,this._motion_channel=null,this._gzTx=!1,this._sendQueue=Promise.resolve(),this._recvQueue=Promise.resolve(),this.input=null,this.clipboardcontent=[],this.onserversettings=null,this.ondisplaysettings=null,this.ondisplayowner=null,this.onpagevisibility=null,this.ondisplayconfig=null,this.onprintdocument=null,this.onccrate=null}_setStatus(e){this.onstatus!==null&&this.onstatus(e)}_setDebug(e){this.ondebug!==null&&this.ondebug(e)}_setError(e){this.onerror!==null&&this.onerror(e)}_setConnectionState(e){this.onconnectionstatechange!==null&&this.onconnectionstatechange(e)}_onSignalingICE(e){this._setDebug(`received ice candidate from signaling server: `+JSON.stringify(e)),this.forceTurn&&JSON.stringify(e).indexOf(`relay`)<0?this._setDebug(`Rejecting non-relay ICE candidate: `+JSON.stringify(e)):this.peerConnection.addIceCandidate(e).catch(this._setError)}_onPeerICE(e){e.candidate===null?this._setStatus(`Completed ICE candidates from peer connection`):this.signaling.sendICE(e.candidate)}_onSDP(e){e.type==`offer`?(console.log(`Received remote SDP`,e),this.peerConnection.setRemoteDescription(e).then(()=>{this._setDebug(`received SDP offer, creating answer`),this._prepareUplinkTransceivers(e.sdp),this.peerConnection.createAnswer().then(t=>{if(!/[^-]sps-pps-idr-in-keyframe=1[^\d]/gm.test(t.sdp)&&/[^-]packetization-mode=/gm.test(t.sdp)&&(console.log(`Overriding WebRTC SDP to include sps-pps-idr-in-keyframe=1`),t.sdp=/[^-]sps-pps-idr-in-keyframe=\d+/gm.test(t.sdp)?t.sdp.replace(/sps-pps-idr-in-keyframe=\d+/gm,`sps-pps-idr-in-keyframe=1`):t.sdp.replace(`packetization-mode=`,`sps-pps-idr-in-keyframe=1;packetization-mode=`)),t.sdp.indexOf(`multiopus`)===-1){!/[^-]stereo=1[^\d]/gm.test(t.sdp)&&/[^-]useinbandfec=/gm.test(t.sdp)&&(console.log(`Overriding WebRTC SDP to allow stereo audio`),t.sdp=/[^-]stereo=\d+/gm.test(t.sdp)?t.sdp.replace(/stereo=\d+/gm,`stereo=1`):t.sdp.replace(`useinbandfec=`,`stereo=1;useinbandfec=`));let n=e.sdp.match(/^a=ptime:(\d+)/m),r=Math.max(3,Math.min(10,n?parseInt(n[1],10):10));!RegExp(`[^-]minptime=`+r+`[^\\d]`,`gm`).test(t.sdp)&&/[^-]useinbandfec=/gm.test(t.sdp)&&(console.log(`Overriding WebRTC SDP to allow low-latency audio packet (minptime=`+r+`)`),t.sdp=/[^-]minptime=\d+/gm.test(t.sdp)?t.sdp.replace(/minptime=\d+/gm,`minptime=`+r):t.sdp.replace(`useinbandfec=`,`minptime=`+r+`;useinbandfec=`))}console.log(`Created local SDP`,t);let n=t.sdp,r=ct(e.sdp,n),i=e=>this.peerConnection.setLocalDescription({type:`answer`,sdp:e}),a=()=>this.peerConnection.getReceivers().some(e=>e.track&&e.track.kind===`audio`&&e.getParameters().codecs.some(e=>/multiopus/i.test(e.mimeType)));(r===n?i(n):i(r).catch(()=>i(n))).then(()=>{this._setDebug(`Sending SDP answer`);let e=this.peerConnection.localDescription,t=e.sdp!==n&&e.sdp.indexOf(`multiopus`)!==-1;this.signaling.sendSDP(t&&!a()?{type:`answer`,sdp:n}:e)}).catch(e=>{this._setError(`Error setting local description: `+e)})}).catch(()=>{this._setError(`Error creating local SDP`)})}).catch(e=>{this._setError(`Error setting remote description: `+e)})):this._setError(`received SDP was not type offer.`)}_prepareUplinkTransceivers(e){if(this._micTransceiver=null,this._webcamTransceiver=null,!e||!this.peerConnection)return;let t={audio:null,video:null},n=null,r=null,i=!1,a=()=>{r&&i&&n!==null&&t[r]===null&&Object.prototype.hasOwnProperty.call(t,r)&&(t[r]=n)};for(let t of e.split(/\r?\n/))t.startsWith(`m=`)?(a(),r=t.slice(2).split(` `)[0],n=null,i=!1):t.startsWith(`a=mid:`)?n=t.slice(6).trim():t.trim()===`a=recvonly`&&(i=!0);a();let o=this.peerConnection.getTransceivers(),s=e=>{if(e===null)return null;let t=o.find(t=>t.mid===e);if(t)try{t.direction=`sendonly`}catch{}return t||null};this._micTransceiver=s(t.audio),this._webcamTransceiver=s(t.video)}async setMicrophone(e,t=null){if(e){if(!this._micTransceiver)throw Error(`Microphone is disabled on this server.`);if(this._micStream||this._micPending)return!0;if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return!1;let e={channelCount:1,sampleRate:24e3,echoCancellation:!0,noiseSuppression:!0,autoGainControl:!0};t&&(e.deviceId={exact:t});let n=this._micPending={withdrawn:!1},r;try{r=await navigator.mediaDevices.getUserMedia({audio:e,video:!1})}finally{this._micPending=null}if(n.withdrawn)return r.getTracks().forEach(e=>e.stop()),null;this._micStream=r;let i=this._micStream.getAudioTracks()[0];return this._micTransceiver&&this._micTransceiver.sender&&i&&await this._micTransceiver.sender.replaceTrack(i),!0}if(this._micPending&&(this._micPending.withdrawn=!0),this._micTransceiver&&this._micTransceiver.sender)try{await this._micTransceiver.sender.replaceTrack(null)}catch{}return this._micStream&&=(this._micStream.getTracks().forEach(e=>e.stop()),null),!0}async setWebcam(e,t=null,{width:n=1280,height:r=720,fps:i=30,codec:a=`auto`}={}){if(e){if(!this._webcamTransceiver)throw Error(`Webcam is disabled on this server.`);if(this._webcamStream||this._webcamPending)return!0;if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return!1;let e={width:{ideal:n},height:{ideal:r},frameRate:{ideal:i}};t&&(e.deviceId={exact:t});let o=this._webcamPending={withdrawn:!1},s;try{s=await navigator.mediaDevices.getUserMedia({video:e,audio:!1})}finally{this._webcamPending=null}if(o.withdrawn)return s.getTracks().forEach(e=>e.stop()),null;let c=s.getVideoTracks()[0];try{c&&(await this._setSenderActive(this._webcamTransceiver.sender,!0),await this._webcamTransceiver.sender.replaceTrack(c))}catch(e){throw s.getTracks().forEach(e=>e.stop()),e}return this._webcamStream=s,await this.setWebcamCodec(a),!0}if(this._webcamPending&&(this._webcamPending.withdrawn=!0),this._webcamTransceiver&&this._webcamTransceiver.sender){await this._setSenderActive(this._webcamTransceiver.sender,!1);try{await this._webcamTransceiver.sender.replaceTrack(null)}catch{}}return this._webcamStream&&=(this._webcamStream.getTracks().forEach(e=>e.stop()),null),!0}async setWebcamCodec(e){let t=this._webcamTransceiver&&this._webcamTransceiver.sender;if(!t||!t.track)return!1;let n=`video/${String(e||`auto`).toLowerCase()}`;try{let e=t.getParameters();if(!e.encodings||e.encodings.length===0)return!1;let r=(e.codecs||[]).find(e=>e.mimeType.toLowerCase()===n)||null,i=e.encodings[0].codec||null;if(r){if(i&&i.mimeType.toLowerCase()===n)return!0;e.encodings[0].codec={mimeType:r.mimeType,clockRate:r.clockRate,sdpFmtpLine:r.sdpFmtpLine}}else{if(!i)return!1;delete e.encodings[0].codec}return await t.setParameters(e),!!r}catch(e){return console.warn(`Webcam codec not applied to the sender:`,e),!1}}async _setSenderActive(e,t){try{let n=e.getParameters();if(!n.encodings||n.encodings.length===0)return;let r=!1;n.encodings.forEach(e=>{e.active!==t&&(e.active=t,r=!0)}),r&&await e.setParameters(n)}catch(e){console.warn(`Sender encoding activation not applied:`,e)}}get webcamTrack(){return this._webcamStream&&this._webcamStream.getVideoTracks()[0]||null}_onLocalSDP(e){this._setDebug(`Created local SDP: `+JSON.stringify(e))}_ontrack(e){this._setStatus(`Received incoming `+e.track.kind+` stream from peer`),this.streams||=[],this.streams.push([e.track.kind,e.streams]),e.track.kind===`video`&&(this.element.srcObject=e.streams[0],this.playStream())}_onPeerdDataChannel(e){this._setStatus(`Peer data channel created: `+e.channel.label),e.channel.label===`pointer`?this._motion_channel=e.channel:(this._send_channel=e.channel,this._send_channel.binaryType=`arraybuffer`,this._send_channel.onmessage=this._onPeerDataChannelMessage.bind(this),this._send_channel.onopen=()=>{typeof CompressionStream<`u`&&this._send_channel.send(`_gz,1`),this.ondatachannelopen!==null&&this.ondatachannelopen()},this._send_channel.onclose=()=>{this.ondatachannelclose!==null&&this.ondatachannelclose()},this._send_channel.onerror=e=>{this._setError(`Unexpected error, data channel closed, ${e.error||`unknown error`}`)})}_onPeerDataChannelMessage(e){if(e.data instanceof ArrayBuffer){let t=new Uint8Array(e.data,0,Math.min(2,e.data.byteLength));if(t[0]===31&&t[1]===139){let t=(async()=>{let t=await new Response(new Blob([e.data]).stream().pipeThrough(new DecompressionStream(`gzip`))).text(),n=this._parseDataChannelMessage(t);return n===null||this._requiresOrderedDelivery(n)?n:(this._routeDataChannelMessage(n),null)})().catch(e=>(this._setError(`failed to decompress data channel message: `+e),null));this._recvQueue=this._recvQueue.then(async()=>{let e=await t;if(e!==null)return this._routeDataChannelMessage(e)}).catch(e=>this._setError(`failed to handle data channel message: `+e));return}this._setError(`unexpected binary data channel message`);return}if(e.data===`_gz,1`){this._gzTx=!0;return}let t=this._parseDataChannelMessage(e.data);if(t!==null){if(this._requiresOrderedDelivery(t))this._recvQueue=this._recvQueue.then(()=>this._routeDataChannelMessage(t)).catch(e=>this._setError(`failed to handle data channel message: `+e));else try{this._routeDataChannelMessage(t)}catch(e){this._setError(`failed to handle data channel message: `+e)}}}_requiresOrderedDelivery(e){return typeof e.type==`string`&&(e.type.startsWith(`clipboard-msg`)||e.type===`server_settings`||e.type===`display_settings`)}_parseDataChannelMessage(e){var t;try{t=JSON.parse(e)}catch(t){return t instanceof SyntaxError?this._setError(`error parsing data channel message as JSON: `+e):this._setError(`failed to parse data channel message: `+e),null}if(!ot(t)){let n=oe(t).type;return this._setError(typeof n==`string`&&!at.includes(n)?`Unhandled message received: `+n:`malformed data channel message: `+e),null}let n=t;return this._setDebug(`data channel message: `+e),n}_routeDataChannelMessage(e){if(e.type===`pipeline`)this._setStatus(e.data.status);else if(e.type===`stream_info`)this.onstreaminfo!==null&&this.onstreaminfo(e.data);else if(e.type===`stream_stats`)this.onstreamstats!==null&&this.onstreamstats(e.data);else if(e.type===`connection`)this.onconnection!==null&&this.onconnection(!!(e.data&&e.data.poor));else if(st(e)){if(typeof this.onclipboardcontent==`function`)return this.onclipboardcontent(e)}else if(e.type===`cursor`){if(this.oncursorchange!==null&&e.data!==null){let t={curdata:e.data.curdata,width:e.data.width,height:e.data.height,hotx:e.data.hotx,hoty:e.data.hoty,handle:e.data.handle};this._setDebug(`received new cursor contents, ${JSON.stringify(t)}`),this.oncursorchange(t)}}else if(e.type===`system`){if(e.data!=null&&e.data.action!=null){var t=e.data.action;this._setDebug(`received system msg, action: `+t),this.onsystemaction!==null&&this.onsystemaction(t)}}else e.type===`ping`?(this._setDebug(`received server ping: `+JSON.stringify(e.data)),this.sendDataChannelMessage(`pong,`+new Date().getTime()/1e3)):e.type===`latency_measurement`?this.onlatencymeasurement!==null&&this.onlatencymeasurement(e.data.latency_ms):e.type===`server_settings`?this.onserversettings!==null&&this.onserversettings(e.data):e.type===`display_settings`?this.ondisplaysettings!==null&&this.ondisplaysettings(e.data):e.type===`display_owner`?this.ondisplayowner!==null&&this.ondisplayowner():e.type===`page_visibility`?this.onpagevisibility!==null&&this.onpagevisibility():e.type===`display_config_update`?this.ondisplayconfig!==null&&this.ondisplayconfig(e.data):e.type===`print_document`?this.onprintdocument!==null&&this.onprintdocument(e.data):e.type===`cc_rate`?this.onccrate!==null&&e.data&&this.onccrate(e.data.kbps):this._setError(`Unhandled message received: `+e.type)}_handleConnectionStateChange(e){switch(e){case`connected`:this._setStatus(`Connection complete`),this._connected=!0;break;case`disconnected`:this._setError(`Peer connection disconnected`),this._send_channel!==null&&this._send_channel.readyState===`open`&&this._send_channel.close(),this.element.load();break;case`failed`:this._setError(`Peer connection failed`),this.element.load()}}dataChannelBufferedAmount(){return this._send_channel&&this._send_channel.readyState===`open`?this._send_channel.bufferedAmount:0}dataChannelOpen(){return this._send_channel!==null&&this._send_channel.readyState===`open`}async waitForDataChannelDrain(e=1048576){if(this._sendQueue)try{await this._sendQueue}catch{}let t=this._send_channel;!t||t.readyState!==`open`||t.bufferedAmount<=e||(t.bufferedAmountLowThreshold=e,await new Promise(n=>{let r=()=>{t.removeEventListener(`bufferedamountlow`,r),n()};t.addEventListener(`bufferedamountlow`,r),(t.readyState!==`open`||t.bufferedAmount<=e)&&r()}))}motionBufferedAmount(){let e=this._motion_channel;return e!==null&&e.readyState===`open`?e.bufferedAmount:this.dataChannelBufferedAmount()}sendMotionMessage(e){let t=this._motion_channel;t!==null&&t.readyState===`open`?t.send(e):this.sendDataChannelMessage(e)}sendDataChannelMessage(e){this._send_channel!==null&&this._send_channel.readyState===`open`&&(this._gzTx?this._sendQueue=typeof e==`string`&&e.length>=512?this._sendQueue.then(async()=>{let t=await new Response(new Blob([e]).stream().pipeThrough(new CompressionStream(`gzip`))).arrayBuffer();this._send_channel&&this._send_channel.readyState===`open`&&this._send_channel.send(t)}).catch(()=>{}):this._sendQueue.then(()=>{this._send_channel&&this._send_channel.readyState===`open`&&this._send_channel.send(e)}).catch(()=>{}):this._send_channel.send(e))}onGamepadDisconnect(e){this._setStatus(`gamepad: `+e+`, disconnected`)}getConnectionStats(){var e=this.peerConnection,t={general:{bytesReceived:0,bytesSent:0,connectionType:`NA`,currentRoundTripTime:null,availableReceiveBandwidth:0},video:{bytesReceived:0,decoder:`NA`,frameHeight:0,frameWidth:0,framesPerSecond:0,packetsReceived:0,packetsLost:0,codecName:`NA`,jitterBufferDelay:0,jitterBufferEmittedCount:0},audio:{bytesReceived:0,packetsReceived:0,packetsLost:0,codecName:`NA`,jitterBufferDelay:0,jitterBufferEmittedCount:0,concealedSamples:0,concealmentEvents:0,totalSamplesReceived:0,packetsDiscarded:0},data:{bytesReceived:0,bytesSent:0,messagesReceived:0,messagesSent:0}};return new Promise(function(n,r){e.getStats().then(e=>{var r={transports:{},candidatePairs:{},selectedCandidatePairId:null,remoteCandidates:{},localCandidates:{},outbound:{},codecs:{},videoRTP:null,videoTrack:null,audioRTP:null,audioTrack:null,dataChannel:null},i=[];e.forEach(e=>{i.push(e),F(e,`transport`)?r.transports[e.id]=e:F(e,`candidate-pair`)?(r.candidatePairs[e.id]=e,e.selected===!0&&(r.selectedCandidatePairId=e.id)):F(e,`inbound-rtp`)?e.kind===`video`?r.videoRTP=e:e.kind===`audio`&&(r.audioRTP=e):e.type===`track`?e.kind===`video`?r.videoTrack=e:e.kind===`audio`&&(r.audioTrack=e):F(e,`data-channel`)?r.dataChannel=e:F(e,`remote-candidate`)?r.remoteCandidates[e.id]=e:F(e,`local-candidate`)?r.localCandidates[e.id]=e:F(e,`outbound-rtp`)?r.outbound[e.kind]=e:F(e,`codec`)&&(r.codecs[e.id]=e)});var a=r.videoRTP;if(a!==null){t.video.bytesReceived=a.bytesReceived,t.video.decoder=a.decoderImplementation||`unknown`,t.video.frameHeight=a.frameHeight,t.video.frameWidth=a.frameWidth,t.video.framesPerSecond=a.framesPerSecond,t.video.packetsReceived=a.packetsReceived,t.video.packetsLost=a.packetsLost;let e=r.codecs[a.codecId];e!==void 0&&(t.video.codecName=e.mimeType.split(`/`)[1].toUpperCase())}var o=r.audioRTP;if(o!==null){t.audio.bytesReceived=o.bytesReceived,t.audio.packetsReceived=o.packetsReceived,t.audio.packetsLost=o.packetsLost,o.concealedSamples!==void 0&&(t.audio.concealedSamples=o.concealedSamples),o.concealmentEvents!==void 0&&(t.audio.concealmentEvents=o.concealmentEvents),o.totalSamplesReceived!==void 0&&(t.audio.totalSamplesReceived=o.totalSamplesReceived),o.packetsDiscarded!==void 0&&(t.audio.packetsDiscarded=o.packetsDiscarded);let e=r.codecs[o.codecId];e!==void 0&&(t.audio.codecName=e.mimeType.split(`/`)[1].toUpperCase())}var s=r.dataChannel;if(s!==null&&(t.data.bytesReceived=s.bytesReceived,t.data.bytesSent=s.bytesSent,t.data.messagesReceived=s.messagesReceived,t.data.messagesSent=s.messagesSent),Object.keys(r.transports).length>0){var c=r.transports[Object.keys(r.transports)[0]];t.general.bytesReceived=c.bytesReceived,t.general.bytesSent=c.bytesSent,r.selectedCandidatePairId=c.selectedCandidatePairId}else r.selectedCandidatePairId!==null&&(t.general.bytesReceived=r.candidatePairs[r.selectedCandidatePairId].bytesReceived,t.general.bytesSent=r.candidatePairs[r.selectedCandidatePairId].bytesSent);if(r.selectedCandidatePairId!==null){var l=r.candidatePairs[r.selectedCandidatePairId];if(l!==void 0){l.availableIncomingBitrate!==void 0&&(t.general.availableReceiveBandwidth=l.availableIncomingBitrate),l.currentRoundTripTime!==void 0&&(t.general.currentRoundTripTime=l.currentRoundTripTime);var u=r.remoteCandidates[l.remoteCandidateId];u!==void 0&&(t.general.connectionType=u.candidateType)}}t.general.packetsReceived=t.video.packetsReceived+t.audio.packetsReceived,t.general.packetsLost=t.video.packetsLost+t.audio.packetsLost,r.videoRTP!==null&&(t.video.jitterBufferDelay=r.videoRTP.jitterBufferDelay,t.video.jitterBufferEmittedCount=r.videoRTP.jitterBufferEmittedCount),r.audioRTP!==null&&(t.audio.jitterBufferDelay=r.audioRTP.jitterBufferDelay,t.audio.jitterBufferEmittedCount=r.audioRTP.jitterBufferEmittedCount),n({...t,reports:r,allReports:i})}).catch(e=>r(e))})}playStream(){this.element.srcObject instanceof MediaStream||this.element.load();var e=this.element.play();e!==void 0&&e.then(()=>{this._setDebug(`Stream is playing.`)}).catch(()=>{this.onplaystreamrequired===null?this._setDebug(`Stream play failed and no onplaystreamrequired was bound.`):this.onplaystreamrequired()})}connect(){if(this.peerConnection=new RTCPeerConnection(this.rtcPeerConfig),this.peerConnection.ontrack=this._ontrack.bind(this),this.peerConnection.onicecandidate=this._onPeerICE.bind(this),this.peerConnection.ondatachannel=this._onPeerdDataChannel.bind(this),this.peerConnection.onconnectionstatechange=()=>{this._handleConnectionStateChange(this.peerConnection.connectionState),this._setConnectionState(this.peerConnection.connectionState)},this.forceTurn){this._setStatus(`forcing use of TURN server`);let e=this.peerConnection.getConfiguration();e.iceTransportPolicy=`relay`,this.peerConnection.setConfiguration(e)}this.signaling.peer_id=this.peer_id,this.signaling.connect()}reset(){this.cursor_cache=new Map;var e=this.peerConnection.signalingState;this._send_channel!==null&&this._send_channel.readyState===`open`&&this._send_channel.close(),this.peerConnection!==null&&this.peerConnection.close(),e===`stable`?this.connect():setTimeout(()=>{this.connect()},3e3)}};function ut(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),e=>e.toString(16).padStart(2,`0`)).join(``)}var dt=400,I=[`offer`,`answer`,`pranswer`,`rollback`],ft=1e3,pt=class{constructor(e,t,n,r,i,a,o){E(this,`capabilities`,null),E(this,`tenBitCapabilities`,null),E(this,`pageSize`,null),E(this,`peer_id`,1),E(this,`_ws_conn`,null),E(this,`_server`,void 0),E(this,`onstatus`,null),E(this,`onfatalretry`,null),E(this,`onerror`,null),E(this,`ondebug`,null),E(this,`onice`,null),E(this,`onsdp`,null),E(this,`ondisconnect`,null),E(this,`resumable`,null),E(this,`onresumed`,null),E(this,`resume_key`,ut()),E(this,`_resuming`,!1),E(this,`_resume_lines`,[]),E(this,`state`,`disconnected`),E(this,`retry_count`,0),E(this,`_retry_timer`,null),E(this,`_backoff`,0),E(this,`_forget_socket`,()=>{}),E(this,`_intentional_close`,!1),E(this,`currRes`,null),E(this,`peer_type`,`client`),E(this,`client_type`,void 0),E(this,`server_peer_id`,null),E(this,`client_slot`,void 0),E(this,`client_strict_viewer`,void 0),E(this,`client_token`,void 0),E(this,`display_id`,void 0),E(this,`display_position`,void 0),E(this,`onshowalert`,null),this._server=e,this.client_type=t,this.client_slot=n,this.client_strict_viewer=r,this.client_token=i,this.display_id=a||`primary`,this.display_position=o||`right`,window.addEventListener(`online`,()=>{this._retry_timer&&(clearTimeout(this._retry_timer),this._retry_timer=null,this._backoff=0,this.retry_count--,this._scheduleRetry())})}_setStatus(e){this.onstatus!==null&&this.onstatus(e)}_setDebug(e){this.ondebug!==null&&this.ondebug(e)}_setError(e){this.onerror!==null&&this.onerror(e)}_setSDP(e){this.onsdp!==null&&this.onsdp(e)}_setICE(e){this.onice!==null&&this.onice(e)}async _onServerOpen(){this.state=`connected`;let e={client_type:this.client_type,client_slot:this.client_slot,client_strict_viewer:this.client_strict_viewer,client_token:this.client_token,display_id:this.display_id,display_position:this.display_position,client_tab_id:Be(),cc_start_kbps:We(this.display_id),resume_key:this.resume_key};if(this.capabilities)try{e.fullcolor_codecs=await this.capabilities()}catch{}if(this.tenBitCapabilities)try{e.tenbit_codecs=await this.tenBitCapabilities()}catch{}if(this.pageSize)try{let t=this.pageSize();t&&(e.page_size=t)}catch{}this._ws_conn&&this._ws_conn.readyState===WebSocket.OPEN&&(this._ws_conn.send(`HELLO ${this.peer_type} ${JSON.stringify(e)}`),this._setStatus(`Registering with server, peer type: `+this.peer_type+`, client type: `+this.client_type),this.retry_count=0,this._backoff=0)}_scheduleRetry(){if(this._retry_timer)return;this.retry_count++;let e=Math.min(dt*2**this._backoff,ft);this._backoff++,this._retry_timer=setTimeout(()=>{this._retry_timer=null,this.retry_count>3?this.onfatalretry===null?window.location.reload():this.onfatalretry():this.connect()},e)}retry(){this.retry_count=0,this._scheduleRetry()}_onServerError(){this._setStatus(`Connection error, retrying.`),this._ws_conn.readyState===this._ws_conn.CLOSED&&this._scheduleRetry()}_setupCall(){this._setStatus(`Initiating session with server.`),this._ws_conn.send(`SESSION server`)}_onServerMessage(e){if(typeof e.data!=`string`){this._setError(`server message is not text`);return}let t=e.data;if(this._setDebug(`server message: `+t),t===`HELLO`){if(this._resuming){this._setStatus(`Session not resumed; starting a new one.`),this.reconnect();return}this._setStatus(`Registered with server.`),this._setupCall();return}if(t.startsWith(`RESUMED `)){this._setStatus(`Session resumed.`),this.server_peer_id=t.split(` `)[1],this._resuming=!1;for(let e of this._resume_lines.splice(0))this._ws_conn.send(e);this.onresumed!==null&&this.onresumed();return}if(t.startsWith(`SESSION_OK`)){this._setStatus(`Session established with server.`),this.server_peer_id=t.split(` `)[1];return}if(t.startsWith(`ERROR`)){t===`ERROR peer server not found`&&(this._setError(`Server not found. Retrying...`),setTimeout(()=>{this._setupCall()},1e3));return}let n;try{n=oe(JSON.parse(t.substring(t.indexOf(` `)+1)))}catch(e){e instanceof SyntaxError?this._setError(`error parsing message as JSON: `+t):this._setError(`failed to parse message: `+t);return}let r=oe(n.sdp),i=se(r.type,I);if(n.sdp!=null&&i)this._setSDP(new RTCSessionDescription({type:i,sdp:ce(r.sdp)}));else if(n.ice!=null&&x(n.ice)){let e=n.ice,t=new RTCIceCandidate({candidate:ce(e.candidate),sdpMid:ce(e.sdpMid),sdpMLineIndex:le(e.sdpMLineIndex),usernameFragment:ce(e.usernameFragment)});this._setICE(t)}else this._setError(`unhandled JSON message: `+n)}_onServerClose(e){if(this.state===`connecting`){this.state=`disconnected`,this._scheduleRetry();return}this.state=`disconnected`,this._setError(`Server closed connection.`);let t=this._intentional_close;this._intentional_close=!1,this.ondisconnect!==null&&(e.code===4e3?this.onshowalert!==null&&this.onshowalert(e.reason):e.code===4001?this.onshowalert!==null&&this.onshowalert(e.reason||`Session superseded by a new connection. Reload to take over.`):(e.code===1e3||e.code===1001)&&t?this.ondisconnect(!1):this.resumable!==null&&this.resumable()?(console.log(`Signaling socket cut; resuming the session.`),this._resuming=!0,this.connect()):(console.log(`Reconnecting due to server-side connection closure.`),this.resume_key=ut(),this.ondisconnect(!0)))}connect(){this.state=`connecting`,this._setStatus(`Connecting to server.`),this._ws_conn=new WebSocket(this._server);let e=!0;this._forget_socket=()=>{e=!1};let t=t=>n=>{e&&t.call(this,n)};this._ws_conn.addEventListener(`open`,t(this._onServerOpen)),this._ws_conn.addEventListener(`error`,t(this._onServerError)),this._ws_conn.onmessage=t=>{e&&this._onServerMessage(t)},this._ws_conn.addEventListener(`close`,t(this._onServerClose))}reconnect(){this._forget_socket(),this._retry_timer&&=(clearTimeout(this._retry_timer),null),this.resume_key=ut(),this._resuming=!1,this._resume_lines=[];try{this._ws_conn&&this._ws_conn.close()}catch{}this.state=`disconnected`,this.ondisconnect!==null&&this.ondisconnect(!0)}disconnect(){this._intentional_close=!0,this._ws_conn.close()}sendICE(e){this._setDebug(`sending ice candidate: `+JSON.stringify(e)),this._send(`${this.server_peer_id} ${JSON.stringify({ice:e})}`)}sendSDP(e){this._setDebug(`sending local sdp: `+JSON.stringify(e)),this._send(`${this.server_peer_id} ${JSON.stringify({sdp:e})}`)}_send(e){this._resuming?this._resume_lines.push(e):this._ws_conn.send(e)}},mt={buttons:{a:0,b:1,x:2,y:3,leftshoulder:4,rightshoulder:5,lefttrigger:6,righttrigger:7,back:8,start:9,leftstick:10,rightstick:11,dpup:12,dpdown:13,dpleft:14,dpright:15,guide:16},axes:{leftx:0,lefty:1,rightx:2,righty:3}},ht=4,gt=.05,_t=[[0,1],[2,3]],L=.5,vt=24,yt=()=>({12:!1,13:!1,14:!1,15:!1}),bt=5e3,xt=(()=>{let e=typeof navigator<`u`&&navigator.userAgent||``;return/iPhone|iPad|iPod/i.test(e)?`ios`:/Android/i.test(e)?`android`:/Windows/i.test(e)?`windows`:/Macintosh|Mac OS X/i.test(e)?`mac`:`linux`})(),St=class{constructor(e,t,n,r,i){E(this,`gamepad`,void 0),E(this,`onButton`,void 0),E(this,`onAxis`,void 0),E(this,`onHeld`,void 0),E(this,`onActive`,void 0),E(this,`drivers`,[null]),E(this,`_takenUpAt`,{}),E(this,`_usedAt`,{}),E(this,`_tick`,0),E(this,`_lastHeldBeat`,0),E(this,`state`,{}),E(this,`_active`,!0),E(this,`interval`,void 0),E(this,`_onTouchInput`,void 0),E(this,`rumbleEnabled`,!0),E(this,`_rumbling`,{}),this.gamepad=e,this.onButton=t,this.onAxis=n,this.onHeld=r||null,this.onActive=i||null,this.interval=setInterval(()=>{this._poll()},4),this._onTouchInput=()=>this._poll(),window.addEventListener(`touchgamepadinput`,this._onTouchInput)}get active(){return this.drivers[0]}setSlotCount(e){let t=Math.max(1,e|0);for(;this.drivers.length>t;){let e=this.drivers.length-1;this.drivers[e]!==null&&this._setDriver(e,null,null),this.drivers.pop()}for(;this.drivers.length<t;)this.drivers.push(null)}drivenPosition(e){return this.drivers.indexOf(e)}enable(){this._active||(this._active=!0,console.log(`GamepadManager polling activated.`))}disable(){this._active&&(this._active=!1,this.stopRumble(),console.log(`GamepadManager polling deactivated.`))}async _loadRemapProfile(e,t){t.loadingProfile=!0;let n=`jsdb/${xt}/${e}.json`;try{console.log(`Attempting to load mapping for ${e} from ${n}`);let r=await fetch(n);if(!r.ok){r.status===404?console.log(`No custom mapping file found for ${e}. Using browser default.`):console.warn(`Failed to load mapping for ${e} (HTTP Status: ${r.status})`),t.remapProfile=null;return}let i=oe(await r.json());console.log(`Successfully loaded and applying custom mapping for: ${e}`);let a={buttons:{},axes:{}};for(let e in i){let t=oe(i[e]);if(typeof t.index==`number`){if(t.type===`button`){let n=mt.buttons[e];n!==void 0&&(a.buttons[t.index]=n)}else if(t.type===`axis`){let n=mt.axes[e];n!==void 0&&(a.axes[t.index]=n)}}}t.remapProfile=a}catch(n){console.error(`Error fetching or parsing mapping file for ${e}:`,n),t.remapProfile=null}}_poll(){if(!this._active)return;let e=navigator.getGamepads();this._choose(e);for(let t=0;t<ht;t++){let n=e[t];if(n){let e=this.state[t];if(!e&&(e=this.state[t]={axes:Array(n.axes.length).fill(0),buttons:Array(n.buttons.length).fill(0),dpadAxisState:yt(),remapProfile:null,loadingProfile:!1},n.mapping!==`standard`)){let t=n.id.match(/Vendor: ([0-9a-f]{4}) Product: ([0-9a-f]{4})/i);if(t&&!e.loadingProfile){let n=`${t[1].toLowerCase()}-${t[2].toLowerCase()}`;this._loadRemapProfile(n,e)}}if(this.drivers.indexOf(t)<0)continue;e.buttons.length!==n.buttons.length&&(e.buttons=Array(n.buttons.length).fill(0)),e.axes.length!==n.axes.length&&(e.axes=Array(n.axes.length).fill(0));for(let r=0;r<n.buttons.length;r++){if(n.buttons[r]===void 0)continue;let i=n.buttons[r].value,a=n.buttons[r].pressed,o=r;if(n.mapping!==`standard`&&navigator.userAgent.includes(`Firefox`)&&(r===2?o=3:r===3&&(o=2)),e.buttons[r]!==i){if(e.remapProfile){let t=e.remapProfile.buttons[o];if(t!==void 0)o=t;else continue}this.onButton(t,o,i,a),e.buttons[r]=i}}let r=this._deadzone(n,e);for(let i=0;i<n.axes.length;i++){if(n.axes[i]===void 0)continue;let a=r[i];if(e.axes[i]!==a){if(n.mapping===`standard`||i!==4&&i!==5){let n=i;e.remapProfile&&e.remapProfile.axes[i]!==void 0&&(n=e.remapProfile.axes[i]),this.onAxis(t,n,a)}e.axes[i]=a}}if(n.mapping!==`standard`&&n.axes.length>=6){let r=.5,i={up:n.axes[5]<-.5,down:n.axes[5]>r,left:n.axes[4]<-.5,right:n.axes[4]>r};i.up!==e.dpadAxisState[12]&&(this.onButton(t,12,+!!i.up,i.up),e.dpadAxisState[12]=i.up),i.down!==e.dpadAxisState[13]&&(this.onButton(t,13,+!!i.down,i.down),e.dpadAxisState[13]=i.down),i.left!==e.dpadAxisState[14]&&(this.onButton(t,14,+!!i.left,i.left),e.dpadAxisState[14]=i.left),i.right!==e.dpadAxisState[15]&&(this.onButton(t,15,+!!i.right,i.right),e.dpadAxisState[15]=i.right)}}else this.state[t]&&delete this.state[t]}if(this.onHeld&&this._anyHeld()){let e=Date.now();e-this._lastHeldBeat>=100&&(this._lastHeldBeat=e,this.onHeld())}}_choose(e){this._tick++;let t=[],n=[];for(let r=0;r<ht;r++){let i=e[r];if(!i){delete this._takenUpAt[r],delete this._usedAt[r];continue}t.push(r);let a=this._takenUp(i);a&~(this._takenUpAt[r]||0)&&(this._usedAt[r]=this._tick,this.drivers.indexOf(r)<0&&n.push(r)),this._takenUpAt[r]=a}for(let t=0;t<this.drivers.length;t++){let n=this.drivers[t];n!==null&&!e[n]&&this._setDriver(t,null,null)}let r=t.length<=this.drivers.length?t.filter(e=>this.drivers.indexOf(e)<0):n,i=new Set;for(let t of r){let n=this.drivers.indexOf(null);if(n<0){let e=1/0;for(let t=0;t<this.drivers.length;t++){let r=this.drivers[t],a=r===null?0:this._usedAt[r]||0;!i.has(t)&&a<e&&(e=a,n=t)}}if(n<0)break;i.add(n),this._setDriver(n,t,e[t])}}_takenUp(e){let t=0;for(let n=0;n<e.buttons.length&&n<vt;n++){let r=e.buttons[n];r&&r.value>=L&&(t|=1<<n)}if(e.mapping===`standard`)for(let n=0;n<4&&n<e.axes.length;n++)Math.abs(e.axes[n]||0)>=L&&(t|=1<<vt+n);return t}_setDriver(e,t,n){let r=this.drivers[e],i=r!==null;for(let e of[r,t])this._unreport(e);this.drivers[e]=t,this.onActive&&this.onActive(n,i,e)}_unreport(e){let t=e===null?null:this.state[e];t&&(t.buttons.fill(0),t.axes.fill(0),t.dpadAxisState=yt())}padGone(e){delete this._takenUpAt[e],delete this._usedAt[e],delete this.state[e];let t=this.drivers.indexOf(e);t>=0&&this._setDriver(t,null,null)}reannounce(){let e;try{e=navigator.getGamepads()}catch{return}for(let t=0;t<this.drivers.length;t++){let n=this.drivers[t],r=n===null?null:e[n];r&&(this._unreport(n),this.onActive&&this.onActive(r,!1,t))}}_deadzone(e,t){let n=t.deadzoned||=[];n.length=e.axes.length;for(let t=0;t<e.axes.length;t++){let r=e.axes[t];n[t]=r===void 0||Math.abs(r)<gt?0:r}for(let[r,i]of _t){let a=this._rawAxis(e,t,r),o=this._rawAxis(e,t,i);if(a<0||o<0)continue;let s=Math.hypot(e.axes[a]||0,e.axes[o]||0)<gt;n[a]=s?0:e.axes[a]||0,n[o]=s?0:e.axes[o]||0}return n}_rawAxis(e,t,n){if(e.mapping===`standard`)return n<e.axes.length?n:-1;if(!t.remapProfile)return-1;for(let e in t.remapProfile.axes)if(t.remapProfile.axes[e]===n)return Number(e);return-1}_anyHeld(){for(let e in this.state){let t=this.state[e];if(t.buttons.some(e=>e!==0)||t.axes.some(e=>e!==0))return!0}return!1}rumble(e,t,n,r=null){let i=!(e>0||t>0)||!this.rumbleEnabled||!this._active,a=r===null?`all`:String(r);if(i&&!this._rumbling[a])return;this._rumbling[a]=!i,n=Math.min(bt,Math.max(0,n||0));let o;try{o=Array.from(navigator.getGamepads())}catch{return}for(let a of o){if(!a||!a.connected||r!==null&&a.index!==r)continue;let o=a.vibrationActuator;if(o&&typeof o.playEffect==`function`){let r=i&&typeof o.reset==`function`?o.reset():o.playEffect(`dual-rumble`,{startDelay:0,duration:i?0:n,strongMagnitude:i?0:e,weakMagnitude:i?0:t});r&&typeof r.catch==`function`&&r.catch(()=>{});continue}let s=a.hapticActuators?.[0];if(s&&typeof s.pulse==`function`){let r=s.pulse(i?0:Math.max(e,t),i?0:n);r&&typeof r.catch==`function`&&r.catch(()=>{})}}}stopRumble(){for(let e of Object.keys(this._rumbling))this.rumble(0,0,0,e===`all`?null:Number(e))}setRumbleEnabled(e){this.rumbleEnabled=!!e,this.rumbleEnabled||this.stopRumble()}destroy(){this.stopRumble(),clearInterval(this.interval),window.removeEventListener(`touchgamepadinput`,this._onTouchInput),this.state={},console.log(`GamepadManager destroyed.`)}},Ct=`allow-native-input`,wt=2,Tt=16384,Et=300,Dt=30,Ot=180,R=200,kt=750,At=225,jt=50,Mt=.15,Nt=25,Pt=.25,Ft=4,It=80,Lt=3,Rt=40,zt=120,Bt=15,Vt=1e-4,Ht=120,Ut=12,Wt=4,Gt=2.5,Kt=4,qt=200,Jt=50,z=1,B=16,V=24,H=2e3,Yt=256;function Xt(e){let t=Math.min(1,Math.max(0,(e-Mt)/1.05));return 1+2*t*t*(3-2*t)}function Zt(e){if(!x(e)||typeof e.role!=`string`)return!1;let{slot:t}=e;return t==null||typeof t==`number`||Array.isArray(t)&&t.every(e=>typeof e==`number`)}function Qt(e){let t=(Array.isArray(e)?e:e==null?[]:[e]).map(Number).filter(e=>Number.isInteger(e)&&e>=1);return t.length?t:null}function $t(e){let t=Array.isArray(e)?e[0]:e;return t!=null&&t>0?t-1:void 0}var en=50,tn=10,nn=1.14,U=40;function rn(e){return e&-7|(e&2)<<1|(e&4)>>1}function an(e){return!e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||`pointerType`in e&&e.pointerType!==`mouse`?!1:e.button===2?(e.buttons&3)==1:e.button===0}var on={ShiftLeft:`Shift`,ShiftRight:`Shift`,ControlLeft:`Control`,ControlRight:`Control`,AltLeft:`Alt`,AltRight:`Alt`,MetaLeft:`Meta`,MetaRight:`Meta`};function sn(e){return!!e.altKey||typeof e.getModifierState==`function`&&e.getModifierState(`AltGraph`)}function cn(e,t){return t?t===`Alt`?sn(e):e.getModifierState(t):!1}function ln(e){if(typeof e!=`string`||[...e].length!==1)return!1;let t=e.codePointAt(0);return t>=32&&t!==127}function un(e){return e.isTrusted!==!1||e.__selkiesClipReplay===!0}var W={XK_VoidSymbol:16777215,XK_BackSpace:65288,XK_Tab:65289,XK_Linefeed:65290,XK_Clear:65291,XK_Return:65293,XK_Pause:65299,XK_Scroll_Lock:65300,XK_Sys_Req:65301,XK_Escape:65307,XK_Delete:65535,XK_Multi_key:65312,XK_Codeinput:65335,XK_SingleCandidate:65340,XK_MultipleCandidate:65341,XK_PreviousCandidate:65342,XK_Kanji:65313,XK_Muhenkan:65314,XK_Henkan_Mode:65315,XK_Henkan:65315,XK_Romaji:65316,XK_Hiragana:65317,XK_Katakana:65318,XK_Hiragana_Katakana:65319,XK_Zenkaku:65320,XK_Hankaku:65321,XK_Zenkaku_Hankaku:65322,XK_Touroku:65323,XK_Massyo:65324,XK_Kana_Lock:65325,XK_Kana_Shift:65326,XK_Eisu_Shift:65327,XK_Eisu_toggle:65328,XK_Kanji_Bangou:65335,XK_Zen_Koho:65341,XK_Mae_Koho:65342,XK_Home:65360,XK_Left:65361,XK_Up:65362,XK_Right:65363,XK_Down:65364,XK_Prior:65365,XK_Page_Up:65365,XK_Next:65366,XK_Page_Down:65366,XK_End:65367,XK_Begin:65368,XK_Select:65376,XK_Print:65377,XK_Execute:65378,XK_Insert:65379,XK_Undo:65381,XK_Redo:65382,XK_Menu:65383,XK_Find:65384,XK_Cancel:65385,XK_Help:65386,XK_Break:65387,XK_Mode_switch:65406,XK_script_switch:65406,XK_Num_Lock:65407,XK_KP_Space:65408,XK_KP_Tab:65417,XK_KP_Enter:65421,XK_KP_F1:65425,XK_KP_F2:65426,XK_KP_F3:65427,XK_KP_F4:65428,XK_KP_Home:65429,XK_KP_Left:65430,XK_KP_Up:65431,XK_KP_Right:65432,XK_KP_Down:65433,XK_KP_Prior:65434,XK_KP_Page_Up:65434,XK_KP_Next:65435,XK_KP_Page_Down:65435,XK_KP_End:65436,XK_KP_Begin:65437,XK_KP_Insert:65438,XK_KP_Delete:65439,XK_KP_Equal:65469,XK_KP_Multiply:65450,XK_KP_Add:65451,XK_KP_Separator:65452,XK_KP_Subtract:65453,XK_KP_Decimal:65454,XK_KP_Divide:65455,XK_KP_0:65456,XK_KP_1:65457,XK_KP_2:65458,XK_KP_3:65459,XK_KP_4:65460,XK_KP_5:65461,XK_KP_6:65462,XK_KP_7:65463,XK_KP_8:65464,XK_KP_9:65465,XK_F1:65470,XK_F2:65471,XK_F3:65472,XK_F4:65473,XK_F5:65474,XK_F6:65475,XK_F7:65476,XK_F8:65477,XK_F9:65478,XK_F10:65479,XK_F11:65480,XK_L1:65480,XK_F12:65481,XK_L2:65481,XK_F13:65482,XK_L3:65482,XK_F14:65483,XK_L4:65483,XK_F15:65484,XK_L5:65484,XK_F16:65485,XK_L6:65485,XK_F17:65486,XK_L7:65486,XK_F18:65487,XK_L8:65487,XK_F19:65488,XK_L9:65488,XK_F20:65489,XK_L10:65489,XK_F21:65490,XK_R1:65490,XK_F22:65491,XK_R2:65491,XK_F23:65492,XK_R3:65492,XK_F24:65493,XK_R4:65493,XK_F25:65494,XK_R5:65494,XK_F26:65495,XK_R6:65495,XK_F27:65496,XK_R7:65496,XK_F28:65497,XK_R8:65497,XK_F29:65498,XK_R9:65498,XK_F30:65499,XK_R10:65499,XK_F31:65500,XK_R11:65500,XK_F32:65501,XK_R12:65501,XK_F33:65502,XK_R13:65502,XK_F34:65503,XK_R14:65503,XK_F35:65504,XK_R15:65504,XK_Shift_L:65505,XK_Shift_R:65506,XK_Control_L:65507,XK_Control_R:65508,XK_Caps_Lock:65509,XK_Shift_Lock:65510,XK_Meta_L:65511,XK_Meta_R:65512,XK_Alt_L:65513,XK_Alt_R:65514,XK_Super_L:65515,XK_Super_R:65516,XK_Hyper_L:65517,XK_Hyper_R:65518,XK_ISO_Level3_Shift:65027,XK_ISO_Next_Group:65032,XK_ISO_Prev_Group:65034,XK_ISO_First_Group:65036,XK_ISO_Last_Group:65038,XK_space:32,XK_exclam:33,XK_quotedbl:34,XK_numbersign:35,XK_dollar:36,XK_percent:37,XK_ampersand:38,XK_apostrophe:39,XK_quoteright:39,XK_parenleft:40,XK_parenright:41,XK_asterisk:42,XK_plus:43,XK_comma:44,XK_minus:45,XK_period:46,XK_slash:47,XK_0:48,XK_1:49,XK_2:50,XK_3:51,XK_4:52,XK_5:53,XK_6:54,XK_7:55,XK_8:56,XK_9:57,XK_colon:58,XK_semicolon:59,XK_less:60,XK_equal:61,XK_greater:62,XK_question:63,XK_at:64,XK_A:65,XK_B:66,XK_C:67,XK_D:68,XK_E:69,XK_F:70,XK_G:71,XK_H:72,XK_I:73,XK_J:74,XK_K:75,XK_L:76,XK_M:77,XK_N:78,XK_O:79,XK_P:80,XK_Q:81,XK_R:82,XK_S:83,XK_T:84,XK_U:85,XK_V:86,XK_W:87,XK_X:88,XK_Y:89,XK_Z:90,XK_bracketleft:91,XK_backslash:92,XK_bracketright:93,XK_asciicircum:94,XK_underscore:95,XK_grave:96,XK_quoteleft:96,XK_a:97,XK_b:98,XK_c:99,XK_d:100,XK_e:101,XK_f:102,XK_g:103,XK_h:104,XK_i:105,XK_j:106,XK_k:107,XK_l:108,XK_m:109,XK_n:110,XK_o:111,XK_p:112,XK_q:113,XK_r:114,XK_s:115,XK_t:116,XK_u:117,XK_v:118,XK_w:119,XK_x:120,XK_y:121,XK_z:122,XK_braceleft:123,XK_bar:124,XK_braceright:125,XK_asciitilde:126,XK_nobreakspace:160,XK_exclamdown:161,XK_cent:162,XK_sterling:163,XK_currency:164,XK_yen:165,XK_brokenbar:166,XK_section:167,XK_diaeresis:168,XK_copyright:169,XK_ordfeminine:170,XK_guillemotleft:171,XK_notsign:172,XK_hyphen:173,XK_registered:174,XK_macron:175,XK_degree:176,XK_plusminus:177,XK_twosuperior:178,XK_threesuperior:179,XK_acute:180,XK_mu:181,XK_paragraph:182,XK_periodcentered:183,XK_cedilla:184,XK_onesuperior:185,XK_masculine:186,XK_guillemotright:187,XK_onequarter:188,XK_onehalf:189,XK_threequarters:190,XK_questiondown:191,XK_Agrave:192,XK_Aacute:193,XK_Acircumflex:194,XK_Atilde:195,XK_Adiaeresis:196,XK_Aring:197,XK_AE:198,XK_Ccedilla:199,XK_Egrave:200,XK_Eacute:201,XK_Ecircumflex:202,XK_Ediaeresis:203,XK_Igrave:204,XK_Iacute:205,XK_Icircumflex:206,XK_Idiaeresis:207,XK_ETH:208,XK_Eth:208,XK_Ntilde:209,XK_Ograve:210,XK_Oacute:211,XK_Ocircumflex:212,XK_Otilde:213,XK_Odiaeresis:214,XK_multiply:215,XK_Oslash:216,XK_Ooblique:216,XK_Ugrave:217,XK_Uacute:218,XK_Ucircumflex:219,XK_Udiaeresis:220,XK_Yacute:221,XK_THORN:222,XK_Thorn:222,XK_ssharp:223,XK_agrave:224,XK_aacute:225,XK_acircumflex:226,XK_atilde:227,XK_adiaeresis:228,XK_aring:229,XK_ae:230,XK_ccedilla:231,XK_egrave:232,XK_eacute:233,XK_ecircumflex:234,XK_ediaeresis:235,XK_igrave:236,XK_iacute:237,XK_icircumflex:238,XK_idiaeresis:239,XK_eth:240,XK_ntilde:241,XK_ograve:242,XK_oacute:243,XK_ocircumflex:244,XK_otilde:245,XK_odiaeresis:246,XK_division:247,XK_oslash:248,XK_ooblique:248,XK_ugrave:249,XK_uacute:250,XK_ucircumflex:251,XK_udiaeresis:252,XK_yacute:253,XK_thorn:254,XK_ydiaeresis:255,XK_Hangul:65329,XK_Hangul_Hanja:65332,XK_Hangul_Jeonja:65336,XF86XK_ModeLock:269025025,XF86XK_MonBrightnessUp:269025026,XF86XK_MonBrightnessDown:269025027,XF86XK_KbdLightOnOff:269025028,XF86XK_KbdBrightnessUp:269025029,XF86XK_KbdBrightnessDown:269025030,XF86XK_Standby:269025040,XF86XK_AudioLowerVolume:269025041,XF86XK_AudioMute:269025042,XF86XK_AudioRaiseVolume:269025043,XF86XK_AudioPlay:269025044,XF86XK_AudioStop:269025045,XF86XK_AudioPrev:269025046,XF86XK_AudioNext:269025047,XF86XK_HomePage:269025048,XF86XK_Mail:269025049,XF86XK_Start:269025050,XF86XK_Search:269025051,XF86XK_AudioRecord:269025052,XF86XK_Calculator:269025053,XF86XK_Memo:269025054,XF86XK_ToDoList:269025055,XF86XK_Calendar:269025056,XF86XK_PowerDown:269025057,XF86XK_ContrastAdjust:269025058,XF86XK_RockerUp:269025059,XF86XK_RockerDown:269025060,XF86XK_RockerEnter:269025061,XF86XK_Back:269025062,XF86XK_Forward:269025063,XF86XK_Stop:269025064,XF86XK_Refresh:269025065,XF86XK_PowerOff:269025066,XF86XK_WakeUp:269025067,XF86XK_Eject:269025068,XF86XK_ScreenSaver:269025069,XF86XK_WWW:269025070,XF86XK_Sleep:269025071,XF86XK_Favorites:269025072,XF86XK_AudioPause:269025073,XF86XK_AudioMedia:269025074,XF86XK_MyComputer:269025075,XF86XK_VendorHome:269025076,XF86XK_LightBulb:269025077,XF86XK_Shop:269025078,XF86XK_History:269025079,XF86XK_OpenURL:269025080,XF86XK_AddFavorite:269025081,XF86XK_HotLinks:269025082,XF86XK_BrightnessAdjust:269025083,XF86XK_Finance:269025084,XF86XK_Community:269025085,XF86XK_AudioRewind:269025086,XF86XK_BackForward:269025087,XF86XK_Launch0:269025088,XF86XK_Launch1:269025089,XF86XK_Launch2:269025090,XF86XK_Launch3:269025091,XF86XK_Launch4:269025092,XF86XK_Launch5:269025093,XF86XK_Launch6:269025094,XF86XK_Launch7:269025095,XF86XK_Launch8:269025096,XF86XK_Launch9:269025097,XF86XK_LaunchA:269025098,XF86XK_LaunchB:269025099,XF86XK_LaunchC:269025100,XF86XK_LaunchD:269025101,XF86XK_LaunchE:269025102,XF86XK_LaunchF:269025103,XF86XK_ApplicationLeft:269025104,XF86XK_ApplicationRight:269025105,XF86XK_Book:269025106,XF86XK_CD:269025107,XF86XK_Calculater:269025108,XF86XK_Clear:269025109,XF86XK_Close:269025110,XF86XK_Copy:269025111,XF86XK_Cut:269025112,XF86XK_Display:269025113,XF86XK_DOS:269025114,XF86XK_Documents:269025115,XF86XK_Excel:269025116,XF86XK_Explorer:269025117,XF86XK_Game:269025118,XF86XK_Go:269025119,XF86XK_iTouch:269025120,XF86XK_LogOff:269025121,XF86XK_Market:269025122,XF86XK_Meeting:269025123,XF86XK_MenuKB:269025125,XF86XK_MenuPB:269025126,XF86XK_MySites:269025127,XF86XK_New:269025128,XF86XK_News:269025129,XF86XK_OfficeHome:269025130,XF86XK_Open:269025131,XF86XK_Option:269025132,XF86XK_Paste:269025133,XF86XK_Phone:269025134,XF86XK_Q:269025136,XF86XK_Reply:269025138,XF86XK_Reload:269025139,XF86XK_RotateWindows:269025140,XF86XK_RotationPB:269025141,XF86XK_RotationKB:269025142,XF86XK_Save:269025143,XF86XK_ScrollUp:269025144,XF86XK_ScrollDown:269025145,XF86XK_ScrollClick:269025146,XF86XK_Send:269025147,XF86XK_Spell:269025148,XF86XK_SplitScreen:269025149,XF86XK_Support:269025150,XF86XK_TaskPane:269025151,XF86XK_Terminal:269025152,XF86XK_Tools:269025153,XF86XK_Travel:269025154,XF86XK_UserPB:269025156,XF86XK_User1KB:269025157,XF86XK_User2KB:269025158,XF86XK_Video:269025159,XF86XK_WheelButton:269025160,XF86XK_Word:269025161,XF86XK_Xfer:269025162,XF86XK_ZoomIn:269025163,XF86XK_ZoomOut:269025164,XF86XK_Away:269025165,XF86XK_Messenger:269025166,XF86XK_WebCam:269025167,XF86XK_MailForward:269025168,XF86XK_Pictures:269025169,XF86XK_Music:269025170,XF86XK_Battery:269025171,XF86XK_Bluetooth:269025172,XF86XK_WLAN:269025173,XF86XK_UWB:269025174,XF86XK_AudioForward:269025175,XF86XK_AudioRepeat:269025176,XF86XK_AudioRandomPlay:269025177,XF86XK_Subtitle:269025178,XF86XK_AudioCycleTrack:269025179,XF86XK_CycleAngle:269025180,XF86XK_FrameBack:269025181,XF86XK_FrameForward:269025182,XF86XK_Time:269025183,XF86XK_Select:269025184,XF86XK_View:269025185,XF86XK_TopMenu:269025186,XF86XK_Red:269025187,XF86XK_Green:269025188,XF86XK_Yellow:269025189,XF86XK_Blue:269025190,XF86XK_Suspend:269025191,XF86XK_Hibernate:269025192,XF86XK_TouchpadToggle:269025193,XF86XK_TouchpadOn:269025200,XF86XK_TouchpadOff:269025201,XF86XK_AudioMicMute:269025202,XF86XK_Switch_VT_1:269024769,XF86XK_Switch_VT_2:269024770,XF86XK_Switch_VT_3:269024771,XF86XK_Switch_VT_4:269024772,XF86XK_Switch_VT_5:269024773,XF86XK_Switch_VT_6:269024774,XF86XK_Switch_VT_7:269024775,XF86XK_Switch_VT_8:269024776,XF86XK_Switch_VT_9:269024777,XF86XK_Switch_VT_10:269024778,XF86XK_Switch_VT_11:269024779,XF86XK_Switch_VT_12:269024780,XF86XK_Ungrab:269024800,XF86XK_ClearGrab:269024801,XF86XK_Next_VMode:269024802,XF86XK_Prev_VMode:269024803,XF86XK_LogWindowTree:269024804,XF86XK_LogGrabInfo:269024805},dn={256:960,257:992,258:451,259:483,260:417,261:433,262:454,263:486,264:710,265:742,266:709,267:741,268:456,269:488,270:463,271:495,272:464,273:496,274:938,275:954,278:972,279:1004,280:458,281:490,282:460,283:492,284:728,285:760,286:683,287:699,288:725,289:757,290:939,291:955,292:678,293:694,294:673,295:689,296:933,297:949,298:975,299:1007,302:967,303:999,304:681,305:697,308:684,309:700,310:979,311:1011,312:930,313:453,314:485,315:934,316:950,317:421,318:437,321:419,322:435,323:465,324:497,325:977,326:1009,327:466,328:498,330:957,331:959,332:978,333:1010,336:469,337:501,338:5052,339:5053,340:448,341:480,342:931,343:947,344:472,345:504,346:422,347:438,348:734,349:766,350:426,351:442,352:425,353:441,354:478,355:510,356:427,357:443,358:940,359:956,360:989,361:1021,362:990,363:1022,364:733,365:765,366:473,367:505,368:475,369:507,370:985,371:1017,376:5054,377:428,378:444,379:431,380:447,381:430,382:446,402:2294,466:16777681,711:439,728:418,729:511,731:434,733:445,901:1966,902:1953,904:1954,905:1955,906:1956,908:1959,910:1960,911:1963,912:1974,913:1985,914:1986,915:1987,916:1988,917:1989,918:1990,919:1991,920:1992,921:1993,922:1994,923:1995,924:1996,925:1997,926:1998,927:1999,928:2e3,929:2001,931:2002,932:2004,933:2005,934:2006,935:2007,936:2008,937:2009,938:1957,939:1961,940:1969,941:1970,942:1971,943:1972,944:1978,945:2017,946:2018,947:2019,948:2020,949:2021,950:2022,951:2023,952:2024,953:2025,954:2026,955:2027,956:2028,957:2029,958:2030,959:2031,960:2032,961:2033,962:2035,963:2034,964:2036,965:2037,966:2038,967:2039,968:2040,969:2041,970:1973,971:1977,972:1975,973:1976,974:1979,1025:1715,1026:1713,1027:1714,1028:1716,1029:1717,1030:1718,1031:1719,1032:1720,1033:1721,1034:1722,1035:1723,1036:1724,1038:1726,1039:1727,1040:1761,1041:1762,1042:1783,1043:1767,1044:1764,1045:1765,1046:1782,1047:1786,1048:1769,1049:1770,1050:1771,1051:1772,1052:1773,1053:1774,1054:1775,1055:1776,1056:1778,1057:1779,1058:1780,1059:1781,1060:1766,1061:1768,1062:1763,1063:1790,1064:1787,1065:1789,1066:1791,1067:1785,1068:1784,1069:1788,1070:1760,1071:1777,1072:1729,1073:1730,1074:1751,1075:1735,1076:1732,1077:1733,1078:1750,1079:1754,1080:1737,1081:1738,1082:1739,1083:1740,1084:1741,1085:1742,1086:1743,1087:1744,1088:1746,1089:1747,1090:1748,1091:1749,1092:1734,1093:1736,1094:1731,1095:1758,1096:1755,1097:1757,1098:1759,1099:1753,1100:1752,1101:1756,1102:1728,1103:1745,1105:1699,1106:1697,1107:1698,1108:1700,1109:1701,1110:1702,1111:1703,1112:1704,1113:1705,1114:1706,1115:1707,1116:1708,1118:1710,1119:1711,1168:1725,1169:1709,1488:3296,1489:3297,1490:3298,1491:3299,1492:3300,1493:3301,1494:3302,1495:3303,1496:3304,1497:3305,1498:3306,1499:3307,1500:3308,1501:3309,1502:3310,1503:3311,1504:3312,1505:3313,1506:3314,1507:3315,1508:3316,1509:3317,1510:3318,1511:3319,1512:3320,1513:3321,1514:3322,1548:1452,1563:1467,1567:1471,1569:1473,1570:1474,1571:1475,1572:1476,1573:1477,1574:1478,1575:1479,1576:1480,1577:1481,1578:1482,1579:1483,1580:1484,1581:1485,1582:1486,1583:1487,1584:1488,1585:1489,1586:1490,1587:1491,1588:1492,1589:1493,1590:1494,1591:1495,1592:1496,1593:1497,1594:1498,1600:1504,1601:1505,1602:1506,1603:1507,1604:1508,1605:1509,1606:1510,1607:1511,1608:1512,1609:1513,1610:1514,1611:1515,1612:1516,1613:1517,1614:1518,1615:1519,1616:1520,1617:1521,1618:1522,3585:3489,3586:3490,3587:3491,3588:3492,3589:3493,3590:3494,3591:3495,3592:3496,3593:3497,3594:3498,3595:3499,3596:3500,3597:3501,3598:3502,3599:3503,3600:3504,3601:3505,3602:3506,3603:3507,3604:3508,3605:3509,3606:3510,3607:3511,3608:3512,3609:3513,3610:3514,3611:3515,3612:3516,3613:3517,3614:3518,3615:3519,3616:3520,3617:3521,3618:3522,3619:3523,3620:3524,3621:3525,3622:3526,3623:3527,3624:3528,3625:3529,3626:3530,3627:3531,3628:3532,3629:3533,3630:3534,3631:3535,3632:3536,3633:3537,3634:3538,3635:3539,3636:3540,3637:3541,3638:3542,3639:3543,3640:3544,3641:3545,3642:3546,3647:3551,3648:3552,3649:3553,3650:3554,3651:3555,3652:3556,3653:3557,3654:3558,3655:3559,3656:3560,3657:3561,3658:3562,3659:3563,3660:3564,3661:3565,3664:3568,3665:3569,3666:3570,3667:3571,3668:3572,3669:3573,3670:3574,3671:3575,3672:3576,3673:3577,8194:2722,8195:2721,8196:2723,8197:2724,8199:2725,8200:2726,8201:2727,8202:2728,8210:2747,8211:2730,8212:2729,8213:1967,8215:3295,8216:2768,8217:2769,8218:2813,8220:2770,8221:2771,8222:2814,8224:2801,8225:2802,8226:2790,8229:2735,8230:2734,8240:2773,8242:2774,8243:2775,8248:2812,8254:1150,8361:3839,8364:8364,8453:2744,8470:1712,8471:2811,8478:2772,8482:2761,8531:2736,8532:2737,8533:2738,8534:2739,8535:2740,8536:2741,8537:2742,8538:2743,8539:2755,8540:2756,8541:2757,8542:2758,8592:2299,8593:2300,8594:2301,8595:2302,8658:2254,8660:2253,8706:2287,8711:2245,8728:3018,8730:2262,8733:2241,8734:2242,8743:2270,8744:2271,8745:2268,8746:2269,8747:2239,8756:2240,8764:2248,8771:2249,8773:16785992,8800:2237,8801:2255,8804:2236,8805:2238,8834:2266,8835:2267,8866:3068,8867:3036,8868:3010,8869:3022,8968:3027,8970:3012,8981:2810,8992:2212,8993:2213,9109:3020,9115:2219,9117:2220,9118:2221,9120:2222,9121:2215,9123:2216,9124:2217,9126:2218,9128:2223,9132:2224,9143:2209,9146:2543,9147:2544,9148:2546,9149:2547,9225:2530,9226:2533,9227:2537,9228:2531,9229:2532,9251:2732,9252:2536,9472:2211,9474:2214,9484:2210,9488:2539,9492:2541,9496:2538,9500:2548,9508:2549,9516:2551,9524:2550,9532:2542,9618:2529,9642:2791,9643:2785,9644:2779,9645:2786,9646:2783,9647:2767,9650:2792,9651:2787,9654:2781,9655:2765,9660:2793,9661:2788,9664:2780,9665:2764,9670:2528,9675:2766,9679:2782,9702:2784,9734:2789,9742:2809,9747:2762,9756:2794,9758:2795,9792:2808,9794:2807,9827:2796,9829:2798,9830:2797,9837:2806,9839:2805,10003:2803,10007:2804,10013:2777,10016:2800,10216:2748,10217:2750,12289:1188,12290:1185,12300:1186,12301:1187,12443:1246,12444:1247,12449:1191,12450:1201,12451:1192,12452:1202,12453:1193,12454:1203,12455:1194,12456:1204,12457:1195,12458:1205,12459:1206,12461:1207,12463:1208,12465:1209,12467:1210,12469:1211,12471:1212,12473:1213,12475:1214,12477:1215,12479:1216,12481:1217,12483:1199,12484:1218,12486:1219,12488:1220,12490:1221,12491:1222,12492:1223,12493:1224,12494:1225,12495:1226,12498:1227,12501:1228,12504:1229,12507:1230,12510:1231,12511:1232,12512:1233,12513:1234,12514:1235,12515:1196,12516:1236,12517:1197,12518:1237,12519:1198,12520:1238,12521:1239,12522:1240,12523:1241,12524:1242,12525:1243,12527:1244,12530:1190,12531:1245,12539:1189,12540:1200},fn={lookup:function(e){if(e>=32&&e<=255)return e;let t=dn[e];return t===void 0?16777216|e:t}},pn={};(function(){function e(e,t){if(t===void 0)throw Error(`Undefined keysym for key "`+e+`"`);if(e in pn)throw Error(`Duplicate entry for key "`+e+`"`);pn[e]=[t,t,t,t]}function t(e,t,n){if(t===void 0||n===void 0)throw Error(`Undefined keysym for key "`+e+`"`);if(e in pn)throw Error(`Duplicate entry for key "`+e+`"`);pn[e]=[t,t,n,t]}function n(e,t,n){if(t===void 0||n===void 0)throw Error(`Undefined keysym for key "`+e+`"`);if(e in pn)throw Error(`Duplicate entry for key "`+e+`"`);pn[e]=[t,t,t,n]}t(`Alt`,W.XK_Alt_L,W.XK_Alt_R),e(`AltGraph`,W.XK_ISO_Level3_Shift),e(`CapsLock`,W.XK_Caps_Lock),t(`Control`,W.XK_Control_L,W.XK_Control_R),t(`Meta`,W.XK_Super_L,W.XK_Super_R),e(`NumLock`,W.XK_Num_Lock),e(`ScrollLock`,W.XK_Scroll_Lock),t(`Shift`,W.XK_Shift_L,W.XK_Shift_R),n(`Enter`,W.XK_Return,W.XK_KP_Enter),e(`Tab`,W.XK_Tab),n(` `,W.XK_space,W.XK_KP_Space),n(`ArrowDown`,W.XK_Down,W.XK_KP_Down),n(`ArrowLeft`,W.XK_Left,W.XK_KP_Left),n(`ArrowRight`,W.XK_Right,W.XK_KP_Right),n(`ArrowUp`,W.XK_Up,W.XK_KP_Up),n(`End`,W.XK_End,W.XK_KP_End),n(`Home`,W.XK_Home,W.XK_KP_Home),n(`PageDown`,W.XK_Next,W.XK_KP_Next),n(`PageUp`,W.XK_Prior,W.XK_KP_Prior),e(`Backspace`,W.XK_BackSpace),n(`Clear`,W.XK_Clear,W.XK_KP_Begin),e(`Copy`,W.XF86XK_Copy),e(`Cut`,W.XF86XK_Cut),n(`Delete`,W.XK_Delete,W.XK_KP_Delete),n(`Insert`,W.XK_Insert,W.XK_KP_Insert),e(`Paste`,W.XF86XK_Paste),e(`Redo`,W.XK_Redo),e(`Undo`,W.XK_Undo),e(`Cancel`,W.XK_Cancel),e(`ContextMenu`,W.XK_Menu),e(`Escape`,W.XK_Escape),e(`Execute`,W.XK_Execute),e(`Find`,W.XK_Find),e(`Help`,W.XK_Help),e(`Pause`,W.XK_Pause),e(`Select`,W.XK_Select),e(`ZoomIn`,W.XF86XK_ZoomIn),e(`ZoomOut`,W.XF86XK_ZoomOut),e(`BrightnessDown`,W.XF86XK_MonBrightnessDown),e(`BrightnessUp`,W.XF86XK_MonBrightnessUp),e(`Eject`,W.XF86XK_Eject),e(`LogOff`,W.XF86XK_LogOff),e(`Power`,W.XF86XK_PowerOff),e(`PowerOff`,W.XF86XK_PowerDown),e(`PrintScreen`,W.XK_Print),e(`Hibernate`,W.XF86XK_Hibernate),e(`Standby`,W.XF86XK_Standby),e(`WakeUp`,W.XF86XK_WakeUp),e(`AllCandidates`,W.XK_MultipleCandidate),e(`Alphanumeric`,W.XK_Eisu_toggle),e(`CodeInput`,W.XK_Codeinput),e(`Compose`,W.XK_Multi_key),e(`Convert`,W.XK_Henkan),e(`GroupFirst`,W.XK_ISO_First_Group),e(`GroupLast`,W.XK_ISO_Last_Group),e(`GroupNext`,W.XK_ISO_Next_Group),e(`GroupPrevious`,W.XK_ISO_Prev_Group),e(`NonConvert`,W.XK_Muhenkan),e(`PreviousCandidate`,W.XK_PreviousCandidate),e(`SingleCandidate`,W.XK_SingleCandidate),e(`HangulMode`,W.XK_Hangul),e(`HanjaMode`,W.XK_Hangul_Hanja),e(`JunjaMode`,W.XK_Hangul_Jeonja),e(`Eisu`,W.XK_Eisu_toggle),e(`Hankaku`,W.XK_Hankaku),e(`Hiragana`,W.XK_Hiragana),e(`HiraganaKatakana`,W.XK_Hiragana_Katakana),e(`KanaMode`,W.XK_Kana_Shift),e(`KanjiMode`,W.XK_Kanji),e(`Katakana`,W.XK_Katakana),e(`Romaji`,W.XK_Romaji),e(`Zenkaku`,W.XK_Zenkaku),e(`ZenkakuHankaku`,W.XK_Zenkaku_Hankaku),e(`F1`,W.XK_F1),e(`F2`,W.XK_F2),e(`F3`,W.XK_F3),e(`F4`,W.XK_F4),e(`F5`,W.XK_F5),e(`F6`,W.XK_F6),e(`F7`,W.XK_F7),e(`F8`,W.XK_F8),e(`F9`,W.XK_F9),e(`F10`,W.XK_F10),e(`F11`,W.XK_F11),e(`F12`,W.XK_F12),e(`F13`,W.XK_F13),e(`F14`,W.XK_F14),e(`F15`,W.XK_F15),e(`F16`,W.XK_F16),e(`F17`,W.XK_F17),e(`F18`,W.XK_F18),e(`F19`,W.XK_F19),e(`F20`,W.XK_F20),e(`F21`,W.XK_F21),e(`F22`,W.XK_F22),e(`F23`,W.XK_F23),e(`F24`,W.XK_F24),e(`F25`,W.XK_F25),e(`F26`,W.XK_F26),e(`F27`,W.XK_F27),e(`F28`,W.XK_F28),e(`F29`,W.XK_F29),e(`F30`,W.XK_F30),e(`F31`,W.XK_F31),e(`F32`,W.XK_F32),e(`F33`,W.XK_F33),e(`F34`,W.XK_F34),e(`F35`,W.XK_F35),e(`Close`,W.XF86XK_Close),e(`MailForward`,W.XF86XK_MailForward),e(`MailReply`,W.XF86XK_Reply),e(`MailSend`,W.XF86XK_Send),e(`MediaFastForward`,W.XF86XK_AudioForward),e(`MediaPause`,W.XF86XK_AudioPause),e(`MediaPlay`,W.XF86XK_AudioPlay),e(`MediaRecord`,W.XF86XK_AudioRecord),e(`MediaRewind`,W.XF86XK_AudioRewind),e(`MediaStop`,W.XF86XK_AudioStop),e(`MediaTrackNext`,W.XF86XK_AudioNext),e(`MediaTrackPrevious`,W.XF86XK_AudioPrev),e(`New`,W.XF86XK_New),e(`Open`,W.XF86XK_Open),e(`Print`,W.XK_Print),e(`Save`,W.XF86XK_Save),e(`SpellCheck`,W.XF86XK_Spell),e(`AudioVolumeDown`,W.XF86XK_AudioLowerVolume),e(`AudioVolumeUp`,W.XF86XK_AudioRaiseVolume),e(`AudioVolumeMute`,W.XF86XK_AudioMute),e(`MicrophoneVolumeMute`,W.XF86XK_AudioMicMute),e(`LaunchApplication1`,W.XF86XK_MyComputer),e(`LaunchApplication2`,W.XF86XK_Calculator),e(`LaunchCalendar`,W.XF86XK_Calendar),e(`LaunchMail`,W.XF86XK_Mail),e(`LaunchMediaPlayer`,W.XF86XK_AudioMedia),e(`LaunchMusicPlayer`,W.XF86XK_Music),e(`LaunchPhone`,W.XF86XK_Phone),e(`LaunchScreenSaver`,W.XF86XK_ScreenSaver),e(`LaunchSpreadsheet`,W.XF86XK_Excel),e(`LaunchWebBrowser`,W.XF86XK_WWW),e(`LaunchWebCam`,W.XF86XK_WebCam),e(`LaunchWordProcessor`,W.XF86XK_Word),e(`BrowserBack`,W.XF86XK_Back),e(`BrowserFavorites`,W.XF86XK_Favorites),e(`BrowserForward`,W.XF86XK_Forward),e(`BrowserHome`,W.XF86XK_HomePage),e(`BrowserRefresh`,W.XF86XK_Refresh),e(`BrowserSearch`,W.XF86XK_Search),e(`BrowserStop`,W.XF86XK_Stop),e(`Dimmer`,W.XF86XK_BrightnessAdjust),e(`MediaAudioTrack`,W.XF86XK_AudioCycleTrack),e(`RandomToggle`,W.XF86XK_AudioRandomPlay),e(`SplitScreenToggle`,W.XF86XK_SplitScreen),e(`Subtitle`,W.XF86XK_Subtitle),e(`VideoModeNext`,W.XF86XK_Next_VMode),n(`=`,W.XK_equal,W.XK_KP_Equal),n(`+`,W.XK_plus,W.XK_KP_Add),n(`-`,W.XK_minus,W.XK_KP_Subtract),n(`*`,W.XK_asterisk,W.XK_KP_Multiply),n(`/`,W.XK_slash,W.XK_KP_Divide),n(`.`,W.XK_period,W.XK_KP_Decimal),n(`,`,W.XK_comma,W.XK_KP_Separator),n(`0`,W.XK_0,W.XK_KP_0),n(`1`,W.XK_1,W.XK_KP_1),n(`2`,W.XK_2,W.XK_KP_2),n(`3`,W.XK_3,W.XK_KP_3),n(`4`,W.XK_4,W.XK_KP_4),n(`5`,W.XK_5,W.XK_KP_5),n(`6`,W.XK_6,W.XK_KP_6),n(`7`,W.XK_7,W.XK_KP_7),n(`8`,W.XK_8,W.XK_KP_8),n(`9`,W.XK_9,W.XK_KP_9)})();var mn={8:`Backspace`,9:`Tab`,10:`NumpadClear`,13:`Enter`,16:`ShiftLeft`,17:`ControlLeft`,18:`AltLeft`,19:`Pause`,20:`CapsLock`,21:`Lang1`,25:`Lang2`,27:`Escape`,28:`Convert`,29:`NonConvert`,32:`Space`,33:`PageUp`,34:`PageDown`,35:`End`,36:`Home`,37:`ArrowLeft`,38:`ArrowUp`,39:`ArrowRight`,40:`ArrowDown`,41:`Select`,44:`PrintScreen`,45:`Insert`,46:`Delete`,47:`Help`,48:`Digit0`,49:`Digit1`,50:`Digit2`,51:`Digit3`,52:`Digit4`,53:`Digit5`,54:`Digit6`,55:`Digit7`,56:`Digit8`,57:`Digit9`,91:`MetaLeft`,92:`MetaRight`,93:`ContextMenu`,95:`Sleep`,96:`Numpad0`,97:`Numpad1`,98:`Numpad2`,99:`Numpad3`,100:`Numpad4`,101:`Numpad5`,102:`Numpad6`,103:`Numpad7`,104:`Numpad8`,105:`Numpad9`,106:`NumpadMultiply`,107:`NumpadAdd`,108:`NumpadDecimal`,109:`NumpadSubtract`,110:`NumpadDecimal`,111:`NumpadDivide`,112:`F1`,113:`F2`,114:`F3`,115:`F4`,116:`F5`,117:`F6`,118:`F7`,119:`F8`,120:`F9`,121:`F10`,122:`F11`,123:`F12`,124:`F13`,125:`F14`,126:`F15`,127:`F16`,128:`F17`,129:`F18`,130:`F19`,131:`F20`,132:`F21`,133:`F22`,134:`F23`,135:`F24`,144:`NumLock`,145:`ScrollLock`,166:`BrowserBack`,167:`BrowserForward`,168:`BrowserRefresh`,169:`BrowserStop`,170:`BrowserSearch`,171:`BrowserFavorites`,172:`BrowserHome`,173:`AudioVolumeMute`,174:`AudioVolumeDown`,175:`AudioVolumeUp`,176:`MediaTrackNext`,177:`MediaTrackPrevious`,178:`MediaStop`,179:`MediaPlayPause`,180:`LaunchMail`,181:`MediaSelect`,182:`LaunchApp1`,183:`LaunchApp2`,225:`AltRight`},hn={Backspace:`Backspace`,AltLeft:`Alt`,AltRight:`Alt`,CapsLock:`CapsLock`,ContextMenu:`ContextMenu`,ControlLeft:`Control`,ControlRight:`Control`,Enter:`Enter`,MetaLeft:`Meta`,MetaRight:`Meta`,ShiftLeft:`Shift`,ShiftRight:`Shift`,Tab:`Tab`,Delete:`Delete`,End:`End`,Help:`Help`,Home:`Home`,Insert:`Insert`,PageDown:`PageDown`,PageUp:`PageUp`,ArrowDown:`ArrowDown`,ArrowLeft:`ArrowLeft`,ArrowRight:`ArrowRight`,ArrowUp:`ArrowUp`,NumLock:`NumLock`,NumpadBackspace:`Backspace`,NumpadClear:`Clear`,Escape:`Escape`,F1:`F1`,F2:`F2`,F3:`F3`,F4:`F4`,F5:`F5`,F6:`F6`,F7:`F7`,F8:`F8`,F9:`F9`,F10:`F10`,F11:`F11`,F12:`F12`,F13:`F13`,F14:`F14`,F15:`F15`,F16:`F16`,F17:`F17`,F18:`F18`,F19:`F19`,F20:`F20`,F21:`F21`,F22:`F22`,F23:`F23`,F24:`F24`,F25:`F25`,F26:`F26`,F27:`F27`,F28:`F28`,F29:`F29`,F30:`F30`,F31:`F31`,F32:`F32`,F33:`F33`,F34:`F34`,F35:`F35`,PrintScreen:`PrintScreen`,ScrollLock:`ScrollLock`,Pause:`Pause`,BrowserBack:`BrowserBack`,BrowserFavorites:`BrowserFavorites`,BrowserForward:`BrowserForward`,BrowserHome:`BrowserHome`,BrowserRefresh:`BrowserRefresh`,BrowserSearch:`BrowserSearch`,BrowserStop:`BrowserStop`,Eject:`Eject`,LaunchApp1:`LaunchMyComputer`,LaunchApp2:`LaunchCalendar`,LaunchMail:`LaunchMail`,MediaPlayPause:`MediaPlay`,MediaStop:`MediaStop`,MediaTrackNext:`MediaTrackNext`,MediaTrackPrevious:`MediaTrackPrevious`,Power:`Power`,Sleep:`Sleep`,AudioVolumeDown:`AudioVolumeDown`,AudioVolumeMute:`AudioVolumeMute`,AudioVolumeUp:`AudioVolumeUp`,WakeUp:`WakeUp`},G={isMac:function(){return/Mac|iPod|iPhone|iPad/.test(navigator.platform)},isIOS:function(){return/iPod|iPhone|iPad/.test(navigator.platform)},isWindows:function(){return/Win/.test(navigator.platform)},isLinux:function(){return/Linux/.test(navigator.platform)},isMacDesktop:ze,hasTextInput:function(){return typeof window.TextEvent==`function`},isChrome:function(){return(navigator.userAgentData&&navigator.userAgentData.brands||[]).some(e=>/Chromium|Google Chrome/.test(e.brand))?!0:!!window.chrome&&(!!window.chrome.webstore||!!window.chrome.runtime)},isSafari:function(){return/Safari/.test(navigator.userAgent)&&!/Chrome/.test(navigator.userAgent)},isFirefox:function(){return/Firefox\//.test(navigator.userAgent)}},gn=[`ControlLeft`,`ControlRight`,`MetaLeft`,`MetaRight`];function _n(e){return e===W.XK_Control_L||e===W.XK_Control_R||e===W.XK_Alt_L||e===W.XK_Alt_R||e===W.XK_Super_L||e===W.XK_Super_R||e===W.XK_Meta_L||e===W.XK_Meta_R}var vn={[W.XK_Shift_L]:`Shift`,[W.XK_Shift_R]:`Shift`,[W.XK_Control_L]:`Control`,[W.XK_Control_R]:`Control`,[W.XK_Alt_L]:`Alt`,[W.XK_Alt_R]:`Alt`,[W.XK_Meta_L]:`Meta`,[W.XK_Meta_R]:`Meta`,[W.XK_Super_L]:`Meta`,[W.XK_Super_R]:`Meta`,[W.XK_ISO_Level3_Shift]:`Alt`,[W.XK_Mode_switch]:`Alt`},yn={[W.XK_KP_Space]:W.XK_space,[W.XK_KP_Enter]:W.XK_Return,[W.XK_KP_Equal]:W.XK_equal,[W.XK_KP_Multiply]:W.XK_asterisk,[W.XK_KP_Add]:W.XK_plus,[W.XK_KP_Separator]:W.XK_comma,[W.XK_KP_Subtract]:W.XK_minus,[W.XK_KP_Decimal]:W.XK_period,[W.XK_KP_Divide]:W.XK_slash,[W.XK_KP_0]:W.XK_0,[W.XK_KP_1]:W.XK_1,[W.XK_KP_2]:W.XK_2,[W.XK_KP_3]:W.XK_3,[W.XK_KP_4]:W.XK_4,[W.XK_KP_5]:W.XK_5,[W.XK_KP_6]:W.XK_6,[W.XK_KP_7]:W.XK_7,[W.XK_KP_8]:W.XK_8,[W.XK_KP_9]:W.XK_9},bn={[W.XK_KP_Home]:W.XK_Home,[W.XK_KP_Up]:W.XK_Up,[W.XK_KP_Page_Up]:W.XK_Page_Up,[W.XK_KP_Prior]:W.XK_Prior,[W.XK_KP_Left]:W.XK_Left,[W.XK_KP_Begin]:W.XK_Clear,[W.XK_KP_Right]:W.XK_Right,[W.XK_KP_End]:W.XK_End,[W.XK_KP_Down]:W.XK_Down,[W.XK_KP_Page_Down]:W.XK_Page_Down,[W.XK_KP_Next]:W.XK_Next,[W.XK_KP_Insert]:W.XK_Insert,[W.XK_KP_Delete]:W.XK_Delete,[W.XK_KP_Enter]:W.XK_Return},xn={getKeyCode:function(e){if(e.code){switch(e.code){case`OSLeft`:return`MetaLeft`;case`OSRight`:return`MetaRight`}return e.code}if(e.keyCode in mn){let t=mn[e.keyCode];if(G.isMac()&&t===`ContextMenu`&&(t=`MetaRight`),e.location===2)switch(t){case`ShiftLeft`:return`ShiftRight`;case`ControlLeft`:return`ControlRight`;case`AltLeft`:return`AltRight`}if(e.location===3)switch(t){case`Delete`:return`NumpadDecimal`;case`Insert`:return`Numpad0`;case`End`:return`Numpad1`;case`ArrowDown`:return`Numpad2`;case`PageDown`:return`Numpad3`;case`ArrowLeft`:return`Numpad4`;case`ArrowRight`:return`Numpad6`;case`Home`:return`Numpad7`;case`ArrowUp`:return`Numpad8`;case`PageUp`:return`Numpad9`;case`Enter`:return`NumpadEnter`}return t}return`Unidentified`},getKey:function(e){if(e.key!==void 0&&e.key!==`Unidentified`&&e.key!==`Dead`){switch(e.key){case`OS`:return`Meta`;case`LaunchMyComputer`:return`LaunchApplication1`;case`LaunchCalculator`:return`LaunchApplication2`;case`UIKeyInputUpArrow`:return`ArrowUp`;case`UIKeyInputDownArrow`:return`ArrowDown`;case`UIKeyInputLeftArrow`:return`ArrowLeft`;case`UIKeyInputRightArrow`:return`ArrowRight`;case`UIKeyInputEscape`:return`Escape`}return e.key===`\0`&&xn.getKeyCode(e)===`NumpadDecimal`?`Delete`:e.key}let t=xn.getKeyCode(e);return t in hn?hn[t]:e.charCode?String.fromCharCode(e.charCode):`Unidentified`},getKeysym:function(e){let t=xn.getKey(e);if(t===`Unidentified`)return null;if(t in pn){let n=e.location;if((G.isSafari()&&t===`Meta`&&n===0||G.isChrome()&&t===`Meta`&&n===0&&xn.getKeyCode(e)===`MetaRight`)&&(n=2),t===`Clear`&&n===3&&xn.getKeyCode(e)===`NumLock`&&(n=0),(n===void 0||n>3)&&(n=0),t===`Meta`&&(G.isMac()||G.isIOS())){let t=xn.getKeyCode(e);if(t===`AltLeft`)return W.XK_Meta_L;if(t===`AltRight`)return W.XK_Meta_R}if(t===`Clear`&&xn.getKeyCode(e)===`NumLock`)return W.XK_Num_Lock;if(G.isWindows())switch(t){case`Zenkaku`:case`Hankaku`:return W.XK_Zenkaku_Hankaku;case`Romaji`:case`KanaMode`:return W.XK_Romaji}return pn[t][n]}if(t.length!==1)return null;let n=t.charCodeAt(0);return n?fn.lookup(n):null},getKeysymFromCode:function(e){if(!e)return null;if(/^Key[A-Z]$/.test(e))return fn.lookup(e.charCodeAt(3)+32);if(/^Digit[0-9]$/.test(e))return fn.lookup(e.charCodeAt(5));let t=/^F([1-9]|1[0-2])$/.exec(e);if(t)return W.XK_F1+(parseInt(t[1],10)-1);let n={Minus:45,Equal:61,BracketLeft:91,BracketRight:93,Backslash:92,Semicolon:59,Quote:39,Backquote:96,Comma:44,Period:46,Slash:47,Space:32};if(e in n)return fn.lookup(n[e]);let r={Tab:W.XK_Tab,Enter:W.XK_Return,Backspace:W.XK_BackSpace,Delete:W.XK_Delete,Escape:W.XK_Escape,Insert:W.XK_Insert,Home:W.XK_Home,End:W.XK_End,PageUp:W.XK_Page_Up,PageDown:W.XK_Page_Down,ArrowUp:W.XK_Up,ArrowDown:W.XK_Down,ArrowLeft:W.XK_Left,ArrowRight:W.XK_Right};return e in r?r[e]:null}},Sn=function(e){e.stopPropagation(),e.preventDefault()},Cn=class e{constructor(t,n,r=!1,i=0,a=!1,o=null){E(this,`element`,void 0),E(this,`send`,void 0),E(this,`sendMotion`,void 0),E(this,`motionBacklog`,void 0),E(this,`_pointerSeq`,void 0),E(this,`_isSidebarOpen`,void 0),E(this,`isSharedMode`,void 0),E(this,`controllerSlots`,void 0),E(this,`playerIndex`,void 0),E(this,`cursorDiv`,void 0),E(this,`cursorImg`,void 0),E(this,`cursorHotspot`,void 0),E(this,`_cursorImageBitmap`,void 0),E(this,`_rawHotspotX`,void 0),E(this,`_rawHotspotY`,void 0),E(this,`use_browser_cursors`,void 0),E(this,`_latestMouseX`,void 0),E(this,`_latestMouseY`,void 0),E(this,`displayId`,void 0),E(this,`_echo`,void 0),E(this,`_serverCaret`,void 0),E(this,`_echoDeltas`,void 0),E(this,`_echoComposited`,void 0),E(this,`fingerScroll`,void 0),E(this,`_fingerScrollTimer`,void 0),E(this,`_fingerScrollAt`,void 0),E(this,`_echoTimer`,void 0),E(this,`_echoAsking`,void 0),E(this,`useCssScaling`,void 0),E(this,`_streamDensity`,void 0),E(this,`m`,void 0),E(this,`_layout`,void 0),E(this,`_anchorX`,void 0),E(this,`_anchorY`,void 0),E(this,`_chromeInsetX`,void 0),E(this,`_chromeInsetY`,void 0),E(this,`_sampleClientX`,void 0),E(this,`_sampleClientY`,void 0),E(this,`_sampleAnchorX`,void 0),E(this,`_sampleAnchorY`,void 0),E(this,`_geometryTimer`,void 0),E(this,`buttonMask`,void 0),E(this,`gamepadManager`,void 0),E(this,`_gamepadAnnounced`,void 0),E(this,`gamepadRumble`,void 0),E(this,`x`,void 0),E(this,`y`,void 0),E(this,`_relCarryX`,void 0),E(this,`_relCarryY`,void 0),E(this,`_pointerScaleFrame`,void 0),E(this,`_pendingMove`,void 0),E(this,`_moveFlushScheduled`,void 0),E(this,`_lastMotionSend`,void 0),E(this,`_rawMotionSeen`,void 0),E(this,`_rawPositions`,void 0),E(this,`_rawAnchorX`,void 0),E(this,`_rawAnchorY`,void 0),E(this,`onmenuhotkey`,void 0),E(this,`gamingMode`,void 0),E(this,`_fullscreenKeyboardLock`,void 0),E(this,`shortcutsEnabled`,void 0),E(this,`_escapePresses`,void 0),E(this,`_lastEscapeAt`,void 0),E(this,`ongamingmode`,void 0),E(this,`onnotice`,void 0),E(this,`onfullscreenhotkey`,void 0),E(this,`ongaminghotkey`,void 0),E(this,`ongamepadhotkey`,void 0),E(this,`ongamepadconnected`,void 0),E(this,`ongamepaddisconnected`,void 0),E(this,`listeners`,void 0),E(this,`listeners_context`,void 0),E(this,`_queue`,void 0),E(this,`_primaryAsSecondary`,void 0),E(this,`_controlClickHeld`,void 0),E(this,`_allowThreshold`,void 0),E(this,`_wheelClassified`,void 0),E(this,`_smallestDeltaY`,void 0),E(this,`_smallestLineDeltaY`,void 0),E(this,`_scrollMagnitude`,void 0),E(this,`_wheelAccumY`,void 0),E(this,`_wheelDirY`,void 0),E(this,`_wheelAccumX`,void 0),E(this,`_wheelDirX`,void 0),E(this,`_pinchCarry`,void 0),E(this,`_lastWheelEventTs`,void 0),E(this,`cursorScaleFactor`,void 0),E(this,`_cursorBase64Data`,void 0),E(this,`_guacKeyboardID`,void 0),E(this,`_EVENT_MARKER`,void 0),E(this,`_keyDownList`,void 0),E(this,`_keyHeartbeatTimer`,void 0),E(this,`_KEY_HEARTBEAT_INTERVAL`,void 0),E(this,`_altGrArmed`,void 0),E(this,`_altGrTimeout`,void 0),E(this,`_altGrCtrlTime`,void 0),E(this,`_isSynth`,void 0),E(this,`_altKeysymByCode`,void 0),E(this,`isComposing`,void 0),E(this,`compositionString`,void 0),E(this,`_pendingChord`,void 0),E(this,`_momentaryChordMods`,void 0),E(this,`_momentaryChordModsTimer`,void 0),E(this,`_chordKeySent`,void 0),E(this,`_lastTextInputCommit`,void 0),E(this,`keyboardInputAssist`,void 0),E(this,`_assistTyped`,void 0),E(this,`_assistComposing`,void 0),E(this,`_activeTouches`,void 0),E(this,`_activeTouchIdentifier`,void 0),E(this,`_isTwoFingerGesture`,void 0),E(this,`_twoFinger`,void 0),E(this,`_TAP_THRESHOLD_DISTANCE_SQ`,void 0),E(this,`_TAP_MAX_DURATION`,void 0),E(this,`_trackpadMode`,void 0),E(this,`_trackpadTouches`,void 0),E(this,`_trackpadGestureMode`,void 0),E(this,`_trackpadReleaseTimer`,void 0),E(this,`_trackpadHandoffAt`,void 0),E(this,`trackpadSpeed`,void 0),E(this,`inputAttached`,void 0),E(this,`_longPressTimer`,void 0),E(this,`_longPressTouchIdentifier`,void 0),E(this,`_longPressSince`,void 0),E(this,`_sinkMirrors`,void 0),E(this,`_lastSinkRect`,void 0),E(this,`_lastCursorDensity`,void 0),E(this,`_cursorResizeObserver`,void 0),E(this,`_cursorMutationObserver`,void 0),this.element=t,this.send=n,this.sendMotion=null,this.motionBacklog=null,this._pointerSeq=0,this._isSidebarOpen=!1,this.isSharedMode=r,this.controllerSlots=Qt(o),this.playerIndex=i,this.cursorDiv=document.createElement(`canvas`),this.cursorDiv.style.position=`fixed`,this.cursorDiv.style.pointerEvents=`none`,this.cursorDiv.style.zIndex=`999999`,this.cursorDiv.style.display=`none`,this.cursorDiv.style.left=`0px`,this.cursorDiv.style.top=`0px`,this.cursorDiv.style.willChange=`transform`,this.cursorImg=this.cursorDiv.getContext(`2d`),document.body.appendChild(this.cursorDiv),this.cursorHotspot={x:0,y:0},this._cursorImageBitmap=null,this._rawHotspotX=0,this._rawHotspotY=0,this.use_browser_cursors=!1,this._latestMouseX=0,this._latestMouseY=0,this.displayId=`primary`,this._echo=null,this._echoDeltas=[],this._serverCaret=null,this._echoComposited=!1,this.fingerScroll=!1,this._fingerScrollTimer=null,this._fingerScrollAt=0,this._echoTimer=null,this._echoAsking=!1,this.useCssScaling=a,this._streamDensity=null,this.m=null,this._layout=null,this._anchorX=null,this._anchorY=null,this._chromeInsetX=null,this._chromeInsetY=null,this._sampleClientX=-1e9,this._sampleClientY=-1e9,this._sampleAnchorX=NaN,this._sampleAnchorY=NaN,this._geometryTimer=null,this.buttonMask=0,this.gamepadManager=null,this._gamepadAnnounced={},this.gamepadRumble=!0,this.x=0,this.y=0,this._relCarryX=0,this._relCarryY=0,this._pointerScaleFrame=null,this._pendingMove=null,this._moveFlushScheduled=!1,this._lastMotionSend=-1/0,this._rawMotionSeen=!1,this._rawPositions=window.self===window.top||null,this._rawAnchorX=NaN,this._rawAnchorY=NaN,this.onmenuhotkey=null,this.gamingMode=!1,this._fullscreenKeyboardLock=!1,this.shortcutsEnabled=!0,this._escapePresses=0,this._lastEscapeAt=0,this.ongamingmode=null,this.onnotice=null,this.onfullscreenhotkey=this.enterFullscreen,this.ongaminghotkey=this.toggleGamingMode,this.ongamepadhotkey=null,this.ongamepadconnected=null,this.ongamepaddisconnected=null,this.listeners=[],this.listeners_context=[],this._queue=new ye,this._primaryAsSecondary=!1,this._controlClickHeld=!1,this._allowThreshold=!0,this._wheelClassified=!1,this._smallestDeltaY=1e4,this._smallestLineDeltaY=1e4,this._scrollMagnitude=10,this._wheelAccumY=0,this._wheelDirY=null,this._wheelAccumX=0,this._wheelDirX=null,this._pinchCarry=0,this._lastWheelEventTs=0,this.cursorScaleFactor=null,this._cursorBase64Data=null,this._guacKeyboardID=e._nextGuacID++,this._EVENT_MARKER=`_GUAC_KEYBOARD_HANDLED_BY_${this._guacKeyboardID}`,this._keyDownList={},this._keyHeartbeatTimer=null,this._KEY_HEARTBEAT_INTERVAL=100,this._altGrArmed=!1,this._altGrTimeout=null,this._altGrCtrlTime=0,this._isSynth=!1,this._altKeysymByCode=new Map,this.isComposing=!1,this.compositionString=``,this._pendingChord=null,this._momentaryChordMods=new Set,this._momentaryChordModsTimer=null,this._chordKeySent=!1,this._lastTextInputCommit=null,this.keyboardInputAssist=ge(`keyboard-input-assist`,`input`),this._assistTyped=``,this._assistComposing=!1,this._activeTouches=new Map,this._activeTouchIdentifier=null,this._isTwoFingerGesture=!1,this._twoFinger=null,this._TAP_THRESHOLD_DISTANCE_SQ=100,this._TAP_MAX_DURATION=250,this._trackpadMode=!1,this._trackpadTouches=new Map,this._trackpadGestureMode=null,this._trackpadReleaseTimer=null,this._trackpadHandoffAt=-1/0,this.trackpadSpeed=1,this.inputAttached=!1}setSharedMode(e){this.isSharedMode=!!e}updateControllerSlot(e){let t=Qt(e);String(t)!==String(this.controllerSlots)&&(console.log(`Input class: Controller slots updated to: ${t}`),this.controllerSlots=t,this.gamepadManager&&(this.gamepadManager.setSlotCount(t?t.length:1),this.gamepadManager.reannounce()))}_handleVisibilityMessage(e){if(e.origin!==window.location.origin)return;let t=e.data;typeof t==`object`&&t&&t.type===`sidebarVisibilityChanged`&&(this._isSidebarOpen=!!t.isOpen)}static _asksRawMotion(){return e.rawPointerMotion&&!e._rawMotionRefused}static _viewportSettled(){let e=window.mozInnerScreenX,t=window.mozInnerScreenY;return typeof e!=`number`||typeof t!=`number`||Math.abs(e-window.screenX)<1&&Math.abs(t-window.screenY)<1}_drawAndScaleCursor(){if(!this._cursorImageBitmap)return;let e=this._cursorDensity(),t=this._cursorImageBitmap;this.cursorDiv.width=t.width,this.cursorDiv.height=t.height,this.cursorDiv.style.width=`${t.width/e}px`,this.cursorDiv.style.height=`${t.height/e}px`,this.cursorImg.clearRect(0,0,t.width,t.height),this.cursorImg.drawImage(t,0,0),this.cursorHotspot.x=this._rawHotspotX/e,this.cursorHotspot.y=this._rawHotspotY/e,this._trackpadMode?this._placeEchoCursor():this._updateCursorPosition(this._latestMouseX,this._latestMouseY)}_handleOutsideClick(e){this.use_browser_cursors||this._trackpadMode||this.element.contains(C(e.target))||(this.cursorDiv.style.display=`none`)}_updateCursorPosition(e,t){if(this.cursorDiv.style.display!==`none`){let n=e-this.cursorHotspot.x,r=t-this.cursorHotspot.y;this.cursorDiv.style.transform=`translate(${n}px, ${r}px)`}}_cursorImageSetFunction(){if(e._cursorImageSetFn===void 0&&(e._cursorImageSetFn=null,typeof CSS<`u`&&CSS.supports)){for(let t of[`image-set`,`-webkit-image-set`])if(CSS.supports(`cursor`,`${t}(url("data:image/png;base64,") 2x) 0 0, default`)){e._cursorImageSetFn=t;break}}return e._cursorImageSetFn}_updateBrowserCursor(){if(!this._cursorBase64Data){this.element.style.setProperty(`cursor`,`none`,`important`);return}let e=`url("data:image/png;base64,${this._cursorBase64Data}")`,t=this._cursorDensity(),n=`${e} ${this._rawHotspotX} ${this._rawHotspotY}, default`,r=t===1?null:this._cursorImageSetFunction();r&&(n=`${r}(${e} ${t}x) ${Math.round(this._rawHotspotX/t)} ${Math.round(this._rawHotspotY/t)}, default`),this.element.style.setProperty(`cursor`,n,`important`)}_cursorBitmapFromBase64(e){let t=Uint8Array.from(atob(e),e=>e.charCodeAt(0));return createImageBitmap(new Blob([t],{type:`image/png`}))}async updateServerCursor(e){!e.curdata||parseInt(String(e.handle),10)===0?(this._cursorImageBitmap=null,this._cursorBase64Data=null,this.cursorDiv.style.display=`none`,this.use_browser_cursors&&this.element.style.setProperty(`cursor`,`none`,`important`)):(this._rawHotspotX=parseInt(String(e.hotx))||0,this._rawHotspotY=parseInt(String(e.hoty))||0,this._cursorBase64Data=e.curdata,this._cursorImageBitmap=null,this.inputAttached?this._trackpadMode?(this._cursorImageBitmap=await this._cursorBitmapFromBase64(this._cursorBase64Data),this._drawAndScaleCursor()):this.use_browser_cursors?(this.cursorDiv.style.display=`none`,this._updateBrowserCursor()):(this._cursorImageBitmap=await this._cursorBitmapFromBase64(this._cursorBase64Data),this.element.style.setProperty(`cursor`,`none`,`important`),this.cursorDiv.style.display=`block`,this._drawAndScaleCursor()):(this.cursorDiv.style.display=`none`,this.element.style.cursor=`auto`))}setSynth(e){console.log(`Input: Synthetic mode ${e?`enabled`:`disabled`}.`),this._isSynth=e}updateCssScaling(e){this.useCssScaling!==e&&(console.log(`Input: Updating useCssScaling from ${this.useCssScaling} to ${e}`),this.useCssScaling=e,this._windowMath(),this._refreshCursorScale())}_sendKeyEvent(e,t,n){if(e===null)return;let r=e;if(Object.prototype.hasOwnProperty.call(yn,e)?r=yn[e]:Object.prototype.hasOwnProperty.call(bn,e)&&(r=bn[e]),n)this._keyDownList[t]=r;else{if(!(t in this._keyDownList))return;r=this._keyDownList[t],delete this._keyDownList[t]}this.send((n?`kd,`:`ku,`)+r),n?(this._noteChordKey(r),this._startKeyHeartbeat()):Object.keys(this._keyDownList).length===0&&this._stopKeyHeartbeat()}_startKeyHeartbeat(){this._keyHeartbeatTimer===null&&(this._keyHeartbeatTimer=setInterval(()=>{let e=Object.values(this._keyDownList);e.length===0?this._stopKeyHeartbeat():this.send(`kh,`+e.join(`,`))},this._KEY_HEARTBEAT_INTERVAL))}_stopKeyHeartbeat(){this._keyHeartbeatTimer!==null&&(clearInterval(this._keyHeartbeatTimer),this._keyHeartbeatTimer=null)}_sendMomentaryKey(e){e!==null&&(this._noteChordKey(e),this.send(`kd,`+e),this.send(`ku,`+e))}_noteChordKey(e){!_n(e)&&this._chordModifierHeld()&&(this._chordKeySent=!0)}_anchorComposition(e,t,n=V){let r=this.element;if(this.isComposing||!r||!r.style||typeof r.getBoundingClientRect!=`function`)return;let i=r.getBoundingClientRect(),a=r.offsetWidth||i.width,o=r.offsetHeight||i.height;if(!(i.width>0&&i.height>0&&a>0&&o>0))return;let s=Math.min(Math.max((e-i.left)*a/i.width,0),a-1),c=(t-i.top)*o/i.height,l=Math.min(Math.max(c-n/2,0),Math.max(o-n,0));r.style.setProperty(`box-sizing`,`border-box`),r.style.setProperty(`font-size`,`${n*2/3}px`),r.style.setProperty(`line-height`,`${n}px`),r.style.setProperty(`padding`,`${l}px 0 ${Math.max(o-l-n,0)}px ${s}px`)}onCaret(e){let t=e.split(`,`),[n,r,i,a]=t.slice(2,6).map(Number);this._serverCaret=t.length>=6&&t[1]===this.displayId&&[n,r,i,a].every(Number.isFinite)?{x:n,y:r,w:i,h:a}:null,this._placeServerCaret()}_placeServerCaret(){let e=this._serverCaret,t=e?this._streamBox():null;e&&t&&t.scaleX>0&&t.scaleY>0&&this._anchorComposition(t.left+e.x/t.scaleX,t.top+(e.y+e.h/2)/t.scaleY,Math.max(e.h/t.scaleY,V/3))}_focusCompositionHost(){let e=this.element;if(!e||typeof e.focus!=`function`)return;let t=document.activeElement;if(!(t&&t!==document.body&&t!==e&&(t.tagName===`INPUT`||t.tagName===`TEXTAREA`||`isContentEditable`in t&&t.isContentEditable===!0)))try{e.focus({preventScroll:!0})}catch{}}_releaseDesyncedModifiers(e){if(!(typeof e.getModifierState!=`function`||this._isSynth)&&!(this.isComposing||e.isComposing||e.keyCode===229||e.key===`Process`)){sn(e)||this._altKeysymByCode.clear();for(let t in this._keyDownList){let n=this._keyDownList[t],r=on[t],i=vn[n];(r||i)&&(cn(e,r)||cn(e,i)||this._releaseLostKey(t))}}}_releaseLostKey(e){this._sendKeyEvent(this._keyDownList[e],e,!1),G.isMac()&&on[e]===`Meta`&&this._releaseUnderCommand()}_releaseUnderCommand(){for(let e of Object.keys(this._keyDownList))on[e]||(console.log(`macOS: Force-releasing stuck key: ${e}`),this._sendKeyEvent(this._keyDownList[e],e,!1))}resetKeyboard(){this._stopKeyHeartbeat(),clearTimeout(this._altGrTimeout),this._altGrArmed=!1;for(let e in this._keyDownList)this._sendKeyEvent(this._keyDownList[e],e,!1);this._keyDownList={},this._altKeysymByCode.clear()}releaseInput(){this.resetKeyboard(),this._resetPointerState()}_resetPointerState(){this._activeTouches&&this._activeTouches.clear(),this._activeTouchIdentifier=null,this._isTwoFingerGesture=!1,this._twoFinger=null,this._longPressTimer&&(clearTimeout(this._longPressTimer),this._longPressTimer=null,this._longPressTouchIdentifier=null),clearTimeout(this._trackpadReleaseTimer),this._trackpadReleaseTimer=null,this._trackpadTouches&&this._trackpadTouches.clear(),this._trackpadGestureMode=null,this._controlClickHeld=!1,this.buttonMask!==0&&(this.buttonMask=0,this._sendMouseState())}_forgetLiftedTouches(e,t){if(!e||!t.touches)return;let n=new Set(Array.from(t.touches,e=>e.identifier)),r=new Set(Array.from(t.changedTouches||[],e=>e.identifier));for(let t of e.keys())if(!n.has(t)&&!r.has(t)){this._resetPointerState();return}}_onVisibilityChange(){document.visibilityState===`hidden`&&this.releaseInput()}_guac_markEvent(e){return!e[this._EVENT_MARKER]&&(e[this._EVENT_MARKER]=!0,!0)}_handleKeyDown(t){if(this._escapeHatch(t)){Sn(t);return}if(t.ctrlKey&&t.shiftKey&&this.shortcutsEnabled){let e=null;if(t.code===`KeyM`&&!this.gamingMode?e=this.onmenuhotkey:t.code===`KeyF`&&document.fullscreenElement===null?e=this.onfullscreenhotkey:t.code===`KeyX`?e=this.ongaminghotkey:t.code===`KeyG`&&(e=this.ongamepadhotkey),e!==null&&this._guac_markEvent(t)){e.call(this),Sn(t);return}}if(this._targetHasClass(t.target,Ct)||!this._guac_markEvent(t))return;this._chordKeySent=!1,this._releaseDesyncedModifiers(t);let n=xn.getKeyCode(t);if(n===`CapsLock`&&xn.getKey(t)===`CapsLock`){Sn(t);return}if(n in this._keyDownList){if(t.repeat){Sn(t);return}this._releaseLostKey(n)}if(this.isComposing||t.isComposing||t.keyCode===229){let e=this._altGrArmed;if((t.ctrlKey||t.altKey||t.metaKey||e)&&t.key!==`Dead`&&!this._composesText(t)){let n=xn.getKeysymFromCode(t.code);if(n){if(this.isComposing||t.isComposing)this._pendingChord={keysym:n,ctrl:t.ctrlKey||e,alt:t.altKey,meta:t.metaKey,shift:t.shiftKey,at:performance.now()};else{this._altGrArmed&&(this._altGrArmed=!1,clearTimeout(this._altGrTimeout));let r=this._missingChordModifiers({ctrl:t.ctrlKey||e,alt:t.altKey,meta:t.metaKey,shift:t.shiftKey});this._noteMomentaryChordMods(r);for(let e of r)this.send(`kd,`+e);this._sendMomentaryKey(n);for(let e of r.reverse())this.send(`ku,`+e)}}}Sn(t);return}let r=xn.getKeyCode(t),i=xn.getKeysym(t);if(this._altGrArmed&&(this._altGrArmed=!1,clearTimeout(this._altGrTimeout),r===`AltRight`&&t.timeStamp-this._altGrCtrlTime<50?i=W.XK_ISO_Level3_Shift:this._sendKeyEvent(W.XK_Control_L,`ControlLeft`,!0)),i!==null&&!this._composesText(t)&&(t.ctrlKey||t.metaKey||t.altKey)){let e=xn.getKey(t);if(typeof e==`string`&&[...e].length===1&&e.codePointAt(0)>127){let e=xn.getKeysymFromCode(t.code);e&&(i=e)}}if(r===`Unidentified`&&i){this._sendMomentaryKey(i),Sn(t);return}if(G.isMac()&&e.macCmdAsCtrl&&un(t)&&r!==`MetaLeft`&&r!==`MetaRight`&&t.metaKey&&!t.ctrlKey&&!t.altKey&&!this._commandIsControl()){if(this._keyDownList.MetaLeft||this._keyDownList.MetaRight){console.log(`macOS: Cmd+key detected for code '${r}'. Remapping Cmd to Ctrl.`);let e=this._keyDownList.MetaLeft?`MetaLeft`:`MetaRight`;this._keyDownList.MetaLeft&&this._sendKeyEvent(this._keyDownList.MetaLeft,`MetaLeft`,!1),this._keyDownList.MetaRight&&this._sendKeyEvent(this._keyDownList.MetaRight,`MetaRight`,!1),this._sendKeyEvent(W.XK_Control_L,e,!0)}else this._sendKeyEvent(W.XK_Control_L,`MetaLeft`,!0)}if((G.isMac()||G.isIOS())&&un(t))switch(i){case W.XK_Super_L:e.macCmdAsCtrl&&(i=W.XK_Alt_L);break;case W.XK_Super_R:i=W.XK_Super_L;break;case W.XK_Alt_L:i=W.XK_Mode_switch;break;case W.XK_Alt_R:i=W.XK_ISO_Level3_Shift}if(on[r]===`Alt`&&this._altKeysymByCode.set(r,i),(G.isMac()||G.isIOS())&&un(t)&&i===W.XK_ISO_Level3_Shift){console.log(`macOS: AltRight pressed, sending ISO_Level3_Shift momentarily`),this._sendMomentaryKey(W.XK_ISO_Level3_Shift),Sn(t);return}r in this._keyDownList&&(i=this._keyDownList[r]);let a=[W.XK_Zenkaku_Hankaku,W.XK_Eisu_toggle,W.XK_Katakana,W.XK_Hiragana,W.XK_Romaji];if(G.isWindows()&&a.includes(i)){this._sendMomentaryKey(i),Sn(t);return}if((G.isChrome()||r!==`KeyV`||!t.ctrlKey&&!t.metaKey||t.altKey||this.isComposing)&&Sn(t),r===`ControlLeft`&&G.isWindows()&&un(t)&&!(r in this._keyDownList)){this._altGrArmed=!0,this._altGrCtrlTime=t.timeStamp,this._altGrTimeout=setTimeout(()=>{this._altGrArmed=!1,this._sendKeyEvent(W.XK_Control_L,`ControlLeft`,!0)},100);return}let o=G.isMac()&&t.metaKey&&un(t)&&i!==null&&!on[r];if(i!==null&&!on[r]&&(t.ctrlKey||t.altKey||t.metaKey)&&!this._composesText(t)){let e=this._missingChordModifiers({ctrl:t.ctrlKey,alt:t.altKey,meta:t.metaKey&&!this._commandIsControl(),shift:t.shiftKey});if(e.length>0){this._noteMomentaryChordMods(e);for(let t of e)this.send(`kd,`+t);this._sendKeyEvent(i,r,!0),o&&this._sendKeyEvent(i,r,!1);for(let t of e.reverse())this.send(`ku,`+t);return}}this._sendKeyEvent(i,r,!0),o&&this._sendKeyEvent(i,r,!1)}_escapeHatch(e){if(!this.gamingMode||e.repeat)return!1;let t=performance.now();return(e.code!==`Escape`||t-this._lastEscapeAt>1e3)&&(this._escapePresses=0),this._lastEscapeAt=t,e.code!==`Escape`||(this._escapePresses+=1,this._escapePresses<3)?!1:(this._escapePresses=0,this.toggleGamingMode(),!0)}_handleKeyUp(e){if(this._targetHasClass(e.target,Ct)){let t=xn.getKeyCode(e);t in this._keyDownList&&this._releaseLostKey(t);return}if(!this._guac_markEvent(e))return;Sn(e);let t=xn.getKeyCode(e);if(t===`CapsLock`&&xn.getKey(e)===`CapsLock`)return;G.isMac()&&(t===`MetaLeft`||t===`MetaRight`)&&(console.log(`macOS: Command key ('${t}') released. Cleaning up potentially stuck keys.`),this._releaseUnderCommand()),this._altGrArmed&&(this._altGrArmed=!1,clearTimeout(this._altGrTimeout),this._sendKeyEvent(W.XK_Control_L,`ControlLeft`,!0)),this._altKeysymByCode.delete(t);let n=this._keyDownList[t];this._sendKeyEvent(n,t,!1),G.isWindows()&&(t===`ShiftLeft`||t===`ShiftRight`)&&(`ShiftRight`in this._keyDownList&&this._sendKeyEvent(this._keyDownList.ShiftRight,`ShiftRight`,!1),`ShiftLeft`in this._keyDownList&&this._sendKeyEvent(this._keyDownList.ShiftLeft,`ShiftLeft`,!1))}_updateCompositionText(e){this.compositionString=this._streamTextDiff(this.compositionString,e||``,!0)}_streamTextDiff(e,t,n=!1){let r=Array.from(e),i=Array.from(t),a=0;for(;a<r.length&&a<i.length&&r[a]===i[a];)a++;let o=r.length-a;for(let e=0;e<o;e++)this._sendMomentaryKey(W.XK_BackSpace);let s=[];for(let e=a;e<i.length;e++){let t=fn.lookup(i[e].codePointAt(0));t&&s.push([i[e],t])}if(!n||!this._sendAsCommit(s))for(let[,e]of s)this._sendMomentaryKey(e);return t}_sendAsCommit(e){return e.length<2||!e.some(([,e])=>e>=16777216)||this._chordModifierHeld()?!1:(this.send(`co,end,`+e.map(([e])=>e).join(``)),!0)}_compositionStart(e){this._guac_markEvent(e)&&(this.isComposing=!0,this.compositionString=``,this._lastTextInputCommit=null,this._pendingChord=null)}_flushPendingChord(){let e=this._pendingChord;if(this._pendingChord=null,e===null||performance.now()-e.at>500)return;let t=[];e.ctrl&&t.push(W.XK_Control_L),e.alt&&t.push(W.XK_Alt_L),e.meta&&t.push(W.XK_Super_L),e.shift&&t.push(W.XK_Shift_L),this._noteMomentaryChordMods(t);for(let e of t)this.send(`kd,`+e);this.send(`kd,`+e.keysym),this.send(`ku,`+e.keysym);for(let e of t.reverse())this.send(`ku,`+e)}_compositionUpdate(e){this._guac_markEvent(e)&&this.isComposing&&this._updateCompositionText(e.data)}_compositionEnd(e){if(!this._guac_markEvent(e)||!this.isComposing)return;this._pendingChord!==null&&setTimeout(()=>this._flushPendingChord(),0);let t=this._lastTextInputCommit,n=t!==null&&t.data===e.data&&performance.now()-t.at<400;G.isLinux()&&G.hasTextInput()||!e.data||n?(this._updateCompositionText(``),this.isComposing=!1,this.compositionString=``,this._clearCompositionHostSoon()):(this._updateCompositionText(e.data),this.isComposing=!1,this.compositionString=``,this._clearCompositionHostSoon())}_clearCompositionHostSoon(){setTimeout(()=>{if(this.isComposing)return;let e=this.element;he(e,`input`)&&e.value&&(e.value=``),this._resetAssist(),this._placeServerCaret()},0)}_resetAssist(){let e=this.keyboardInputAssist;e&&e.value&&(e.value=``),this._assistTyped=``}_assistCompositionStart(e){this._guac_markEvent(e)&&(this.isComposing=!0,this._assistComposing=!0,this._lastTextInputCommit=null,this._pendingChord=null)}_assistCompositionEnd(e){this._guac_markEvent(e)&&this._assistComposing&&(this._pendingChord!==null&&setTimeout(()=>this._flushPendingChord(),0),this.isComposing=!1,this._assistComposing=!1,this._assistTyped=this._streamTextDiff(this._assistTyped,(he(e.target,`input`)?e.target.value:``)||``),this._clearCompositionHostSoon())}_assistFocusChange(){this._assistComposing&&(this._assistComposing=!1,this.isComposing=!1),this._assistTyped=``}_typeText(e){let t=[];for(let n of e){let e=fn.lookup(n.codePointAt(0));e&&t.push([n,e])}if(!this._sendAsCommit(t))for(let[,e]of t)this.send(`kd,`+e),this.send(`ku,`+e)}_handleTextInput(e){e.data&&(this._chordEchoPending()||(this.isComposing&&this.compositionString===e.data?this.compositionString=``:(this.isComposing&&this._updateCompositionText(``),this._typeText(e.data)),this._lastTextInputCommit={data:e.data,at:performance.now()},this._clearCompositionHostSoon()))}_chordModifierHeld(){if(this._momentaryChordMods.size>0)return!0;for(let e in this._keyDownList)if(_n(this._keyDownList[e]))return!0;return!1}_chordEchoPending(){return!this._chordModifierHeld()||!this._chordKeySent?!1:(this._chordKeySent=!1,!0)}_missingChordModifiers({ctrl:e,alt:t,meta:n,shift:r}){let i=[];return e&&!this._keysymHeld(W.XK_Control_L,W.XK_Control_R)&&i.push(W.XK_Control_L),t&&!this._keysymHeld(W.XK_Alt_L,W.XK_Alt_R)&&i.push(W.XK_Alt_L),n&&!this._keysymHeld(W.XK_Super_L,W.XK_Super_R,W.XK_Meta_L,W.XK_Meta_R)&&i.push(W.XK_Super_L),r&&!this._keysymHeld(W.XK_Shift_L,W.XK_Shift_R)&&i.push(W.XK_Shift_L),i}_noteMomentaryChordMods(e){for(let t of e)this._momentaryChordMods.add(t);clearTimeout(this._momentaryChordModsTimer),this._momentaryChordModsTimer=setTimeout(()=>this._momentaryChordMods.clear(),250)}_composesText(e){if(!ln(xn.getKey(e)))return!1;for(let e of gn)if(e in this._keyDownList)return!1;return(e.ctrlKey||e.metaKey)&&!(typeof e.getModifierState==`function`&&e.getModifierState(`AltGraph`))?!1:sn(e)&&this._altShiftsLevel(e)}_altShiftsLevel(e){if(this._altKeysymByCode.size===0)return typeof e.getModifierState==`function`&&e.getModifierState(`AltGraph`);for(let e of this._altKeysymByCode.values())if(e===W.XK_Alt_L||e===W.XK_Alt_R)return!1;return!0}_keysymHeld(...e){for(let t in this._keyDownList)if(e.includes(this._keyDownList[t]))return!0;return!1}_commandIsControl(){return this._keyDownList.MetaLeft===W.XK_Control_L||this._keyDownList.MetaRight===W.XK_Control_L}_handleMobileInput(e){let t=e.target;if(!he(t,`input`))return;if(this._chordEchoPending()){this._resetAssist();return}let n=t.value||``;(!this.isComposing||n)&&(this._assistTyped=this._streamTextDiff(this._assistTyped,n),this.isComposing||this._resetAssist())}_pressedButton(e,t){return this._takesControlClick(e,t)?2:e.button===2?(t&&(this._primaryAsSecondary=e.ctrlKey&&(e.buttons&3)==1),this._primaryAsSecondary?(t||(this._primaryAsSecondary=!1),0):2):e.button}_takesControlClick(t,n){if(t.button!==0&&t.button!==2)return!1;if(!n){let e=this._controlClickHeld;return this._controlClickHeld=!1,e}return this._controlClickHeld=e.macCtrlClickAsRightClick&&G.isMac()&&an(t),this._controlClickHeld&&this._releaseControl(),this._controlClickHeld}_releaseControl(){for(let e of Object.keys(this._keyDownList)){let t=this._keyDownList[e];vn[t]===`Control`&&this._sendKeyEvent(t,e,!1)}}_controlClickButtons(e){return this._controlClickHeld?e&1?e&-2|4:(this._controlClickHeld=!1,e):e}_mouseButtonMovement(e){let t=e.type===`pointerrawupdate`,n=!t&&this._rawMotionSeen&&(e.type===`mousemove`||e.type===`pointermove`);if(e.type===`mousemove`&&(this._rawMotionSeen=!1),this.buttonMask===0&&e.target!==this.element)return;if(this._noteScreenAnchor(e),!t){this.inputAttached&&!this.use_browser_cursors&&!this._trackpadMode&&(this.cursorDiv.style.display=`block`,this.element.style.setProperty(`cursor`,`none`,`important`));let t=e.clientX,n=e.clientY;if(e.getPredictedEvents&&typeof e.getPredictedEvents==`function`){let r=e.getPredictedEvents();if(r.length>0){let e=r[r.length-1];t=e.clientX,n=e.clientY}}this.inputAttached&&!this.use_browser_cursors&&!this._trackpadMode&&this._updateCursorPosition(t,n),this._latestMouseX=t,this._latestMouseY=n}if(this._trackpadMode||n)return;let r=this._inputDpr(),i=+(e.type===`mousedown`||e.type===`pointerdown`);i&&this._releaseDesyncedModifiers(e),i&&e.target===this.element&&document.activeElement!==this.element&&this._focusCompositionHost(),i&&e.button===0&&e.target===this.element&&!this._isStreamLocked()&&!this._serverCaret&&this._anchorComposition(e.clientX,e.clientY);var a=`m`;let o=0,s=0,c=ge(`videoCanvas`,`canvas`),l=ge(`stream`,`video`);if((e.type===`mousedown`||e.type===`mouseup`||e.type===`pointerdown`||e.type===`pointerup`||e.type===`pointercancel`)&&(e.button===1&&e.preventDefault(),(e.button===3||e.button===4)&&e.preventDefault()),i&&e.button===0&&e.ctrlKey&&e.shiftKey&&this.shortcutsEnabled){let t=e.target,n=this._streamLockTargets().find(e=>e===t)??this.element,r=()=>this._requestPointerLock(n,r,e=>console.error(`Pointer lock failed:`,e));r(),e.preventDefault();return}if(i&&e.button===0&&this.gamingMode&&this._armPointerLock(),this._isStreamLocked())a=`m2`,o=e.movementX||0,s=e.movementY||0;else if((e.type===`mousemove`||e.type===`pointermove`||t||e.type===`mousedown`||e.type===`mouseup`||e.type===`pointerdown`||e.type===`pointerup`)&&!this._applySinkCoordinates(e.clientX,e.clientY,c,l,e.screenX,e.screenY)){if(this.m||this._windowMath(),this.m){let t=this._clientToServerX(e.clientX)*r,n=this._clientToServerY(e.clientY)*r;this._mapToLayout(t,n,this.m.mouseMultiX*r,this.m.mouseMultiY*r,e.screenX,e.screenY)||(this.x=Math.round(t),this.y=Math.round(n))}else this.x=0,this.y=0}if(e.type===`mousedown`||e.type===`mouseup`||(e.type===`pointerdown`||e.type===`pointerup`)&&e.button>=0){var u=1<<this._pressedButton(e,i);i?this.buttonMask|=u:this.buttonMask&=~u}else e.target===this.element&&(this.buttonMask=this._controlClickButtons(rn(e.buttons)));let d=a===`m2`?o:this.x,f=a===`m2`?s:this.y;if(e.type===`mousemove`||e.type===`pointermove`||t)this._queueCoalescedMouseMove(a,d,f,this.buttonMask);else if(this._flushCoalescedMouseMove(),a===`m2`){let e=this._relativeToServer(d,f);this._sendPointer([`m2`,e[0],e[1],this.buttonMask,0],!1)}else this._sendPointer([`m`,d,f,this.buttonMask,0],!1)}_queueCoalescedMouseMove(e,t,n,r){if(e===`m2`?this._pendingMove&&this._pendingMove.mtype===`m2`?(this._pendingMove.x+=t,this._pendingMove.y+=n,this._pendingMove.buttonMask=r):(this._flushCoalescedMouseMove(),this._pendingMove={mtype:`m2`,x:t,y:n,buttonMask:r}):(this._pendingMove&&this._pendingMove.mtype!==`m`&&this._flushCoalescedMouseMove(),this._pendingMove={mtype:`m`,x:t,y:n,buttonMask:r}),this._moveFlushScheduled)return;let i=wt-(performance.now()-(this._lastMotionSend||0)),a=typeof this.motionBacklog==`function`&&this.motionBacklog()>Tt;if(i<=0&&!a){this._flushCoalescedMouseMove();return}this._moveFlushScheduled=!0;let o=()=>{this._moveFlushScheduled=!1,this._flushCoalescedMouseMove()};a&&window.requestAnimationFrame?window.requestAnimationFrame(o):setTimeout(o,Math.max(0,i))}_flushCoalescedMouseMove(){let e=this._pendingMove;if(e){if(this._pendingMove=null,e.mtype===`m2`){let t=this._relativeToServer(e.x,e.y);if(t[0]===0&&t[1]===0)return;this._sendPointer([e.mtype,t[0],t[1],e.buttonMask,0],!0)}else this._sendPointer([e.mtype,e.x,e.y,e.buttonMask,0],!0);this._lastMotionSend=performance.now()}}_handleRawPointerUpdate(e){this._rawAnchorX=e.screenX-e.clientX,this._rawAnchorY=e.screenY-e.clientY,(this._rawPositions===!0||this._isStreamLocked())&&(e.pointerType===`touch`?this._trackpadRawUpdate(e):(e.pointerType===`mouse`||e.pointerType===`pen`)&&(this._rawMotionSeen=!0,this._sendCoalescedContact(e),this._mouseButtonMovement(e)))}_checkRawPositions(e){Number.isFinite(this._rawAnchorX)&&(this._rawPositions=Math.abs(e.screenX-e.clientX-this._rawAnchorX)<1&&Math.abs(e.screenY-e.clientY-this._rawAnchorY)<1,this._rawPositions||this._isStreamLocked()||(this._rawMotionSeen=!1,e.pointerType===`mouse`&&this._sendCoalescedContact(e)))}_sendCoalescedContact(e){if(e.buttons===0||typeof e.getCoalescedEvents!=`function`||this._isStreamLocked())return;let t=e.getCoalescedEvents(),n=this._moveFlushScheduled,r=this._lastMotionSend;this._moveFlushScheduled=!0;let i=-1/0;for(let e=0;e+1<t.length;e++)t[e].timeStamp-i<wt||(i=t[e].timeStamp,this._mouseButtonMovement(t[e]),this._flushCoalescedMouseMove());this._moveFlushScheduled=n,this._lastMotionSend=r}_sendPointer(e,t){this._pointerSeq+=1;let n=e.join(`,`)+`,`+this._pointerSeq;if((t&&this.sendMotion||this.send)(n),this._trackpadMode&&!this._echoComposited&&e[0]===`m2`&&typeof e[1]==`number`&&typeof e[2]==`number`&&(e[1]!==0||e[2]!==0)){if(this._echoDeltas.push([this._pointerSeq,e[1],e[2]]),this._echoDeltas.length>Yt){let[,e,t]=this._echoDeltas.shift();this._echo&&([this._echo.x,this._echo.y]=this._echoStep(this._echo.x,this._echo.y,e,t))}this._placeEchoCursor()}}_handlePointerDown(e){e.pointerType===`pen`&&(e.preventDefault(),this._mouseButtonMovement(e))}_handlePointerMove(e){e.pointerType===`pen`&&(this._rawMotionSeen||this._sendCoalescedContact(e),this._mouseButtonMovement(e))}_handlePointerUp(e){e.pointerType===`pen`&&this._mouseButtonMovement(e)}_handleTrackpadEvent(e){if(this._targetHasClass(e.target,Ct))return;e.preventDefault(),e.stopPropagation();let t=e.type,n=e.changedTouches;if(t===`touchstart`){this._forgetLiftedTouches(this._trackpadTouches,e);for(let t of n)this._trackpadTouches.set(t.identifier,{id:t.identifier,startT:e.timeStamp,startX:t.clientX,startY:t.clientY,lastX:t.clientX,lastY:t.clientY,lastT:e.timeStamp,speed:null,moved:!1});let t=this._trackpadTouches.size;if(t===1)this._trackpadReleaseTimer===null?this._trackpadGestureMode=`moving`:(clearTimeout(this._trackpadReleaseTimer),this._trackpadReleaseTimer=null,this._trackpadGestureMode=`dragging`);else if(t===2){this._trackpadReleaseButton(),this._trackpadGestureMode=`scrolling`;let[e,t]=this._trackpadTouches.values();this._twoFingerStart(e.lastX,e.lastY,t.lastX,t.lastY)}else this._trackpadReleaseButton(),this._trackpadGestureMode=t===3?`three`:`completed`,this._twoFinger=null}else if(t===`touchmove`){for(let e of this._trackpadTouches.values())if(!e.moved){let t=Array.from(n).find(t=>t.identifier===e.id),r=(t?t.clientX:NaN)-e.startX,i=(t?t.clientY:NaN)-e.startY;r*r+i*i>this._TAP_THRESHOLD_DISTANCE_SQ&&(e.moved=!0)}if(this._trackpadGestureMode===`moving`||this._trackpadGestureMode===`dragging`){let t=this._trackpadTouches.values().next().value,r=t&&Array.from(n).find(e=>e.identifier===t.id);r&&this._trackpadMove(t,r.clientX,r.clientY,e.timeStamp)}else{for(let e of n){let t=this._trackpadTouches.get(e.identifier);t&&(t.lastX=e.clientX,t.lastY=e.clientY)}if(this._trackpadGestureMode===`scrolling`&&this._trackpadTouches.size===2){let[e,t]=this._trackpadTouches.values();this._twoFingerMove(e.lastX,e.lastY,t.lastX,t.lastY)}}}else if(t===`touchend`||t===`touchcancel`){let r=this._trackpadTouches.size,i=t===`touchend`&&!Array.from(this._trackpadTouches.values()).some(e=>e.moved),a=this._trackpadGestureMode,o=r===1&&a===`moving`&&i&&e.timeStamp-this._trackpadTouches.values().next().value.startT>=kt;if((r===2||r===3)&&i&&a!==`completed`||o){let e=r===3?2:4;this.buttonMask|=e,this._sendPointer([`m2`,0,0,this.buttonMask,0],!1),setTimeout(()=>{this.buttonMask&=~e,this._sendPointer([`m2`,0,0,this.buttonMask,0],!1)},50),this._trackpadGestureMode=`completed`}else r===1&&a===`moving`&&i?(this.buttonMask|=1,this._sendPointer([`m2`,0,0,this.buttonMask,0],!1),this._trackpadReleaseTimer=setTimeout(()=>{this._trackpadReleaseTimer=null,this._trackpadReleaseButton()},Ot)):r===1&&a===`dragging`&&(this._trackpadReleaseButton(),i&&(this.buttonMask|=1,this._sendPointer([`m2`,0,0,this.buttonMask,0],!1),this._trackpadReleaseButton()));for(let e of n)this._trackpadTouches.delete(e.identifier);if(this._trackpadTouches.size===0)this._trackpadGestureMode=null,this._twoFinger=null;else if(this._trackpadTouches.size===1&&r>1){let[e]=this._trackpadTouches.values();e.moved=!0,this._trackpadGestureMode=`moving`,this._trackpadHandoffAt=performance.now(),this._twoFinger=null}}}_trackpadRawUpdate(e){let t=this._trackpadGestureMode;!this._trackpadMode||this._trackpadTouches.size!==1||t!==`moving`&&t!==`dragging`||this._trackpadMove(this._trackpadTouches.values().next().value,e.clientX,e.clientY,e.timeStamp)}_trackpadMove(e,t,n,r){let i=t-e.lastX,a=n-e.lastY,o=r-e.lastT;if(o>0&&(i!==0||a!==0)){let t=Math.hypot(i,a)/o;e.speed=e.speed===null?t:e.speed+(1-Math.exp(-o/Nt))*(t-e.speed),e.lastT=r}if(performance.now()-this._trackpadHandoffAt>=R){let t=Xt(e.speed||0)*this.trackpadSpeed,n=this._relativeToServer(i*t,a*t);(n[0]!==0||n[1]!==0)&&this._sendPointer([`m2`,n[0],n[1],this.buttonMask,0],!0)}e.lastX=t,e.lastY=n}setTrackpadSpeed(e){let t=Number(e);Number.isFinite(t)&&(this.trackpadSpeed=Math.min(Ft,Math.max(Pt,t)))}_trackpadReleaseButton(){this._trackpadReleaseTimer!==null&&(clearTimeout(this._trackpadReleaseTimer),this._trackpadReleaseTimer=null),this.buttonMask&1&&(this.buttonMask&=-2,this._sendPointer([`m2`,0,0,this.buttonMask,0],!1))}_sinkBox(e,t,n=!1){let r=(n||window.manual_resolution||this.isSharedMode||window.streamResolutionDiverged)&&e?e:(n||window.manualResolution||window.streamResolutionDiverged)&&t?t:null;if(!r||n&&he(r,`video`)&&!(r.videoWidth>0&&r.videoHeight>0))return null;let i=r.getBoundingClientRect();if(!(i.width>0&&i.height>0)){this._sinkMirrors||={};for(let e of[`videoStream`,`videoWorkerCanvas`]){let t=this._sinkMirrors[e];if(t&&t.isConnected||(t=document.getElementById(e),this._sinkMirrors[e]=t),!t)continue;let n=t.getBoundingClientRect();if(n.width>0&&n.height>0){i=n;break}}}!(i.width>0&&i.height>0)&&this._lastSinkRect&&(i=this._lastSinkRect);let a=(`videoWidth`in r?r.videoWidth:0)||r.width,o=(`videoHeight`in r?r.videoHeight:0)||r.height;if(i.width>0&&i.height>0&&a>0&&o>0){this._lastSinkRect=i;let e=i.left,t=i.top,n=i.width,s=i.height;if(r.tagName===`VIDEO`&&(r.style.objectFit||`contain`)!==`fill`){let r=Math.min(i.width/a,i.height/o);n=a*r,s=o*r,e+=(i.width-n)/2,t+=(i.height-s)/2}return{boxLeft:e,boxTop:t,boxW:n,boxH:s,sinkW:a,sinkH:o}}return null}_noteScreenAnchor(e){let t=e.screenX,n=e.screenY;if(!Number.isFinite(t)||!Number.isFinite(n)||Math.abs(e.clientX-this._sampleClientX)+Math.abs(e.clientY-this._sampleClientY)<8)return;let r=t-e.clientX,i=n-e.clientY,a=r===this._sampleAnchorX&&i===this._sampleAnchorY;this._sampleClientX=e.clientX,this._sampleClientY=e.clientY,this._sampleAnchorX=r,this._sampleAnchorY=i,!a||r===this._anchorX&&i===this._anchorY||(this._anchorX=r,this._anchorY=i,this._chromeInsetX=r-(window.screenX||0),this._chromeInsetY=i-(window.screenY||0),this._publishScreenGeometry())}_streamBox(){let e=this._sinkBox(ge(`videoCanvas`,`canvas`),ge(`stream`,`video`));if(e)return{left:e.boxLeft,top:e.boxTop,width:e.boxW,height:e.boxH,scaleX:e.sinkW/e.boxW,scaleY:e.sinkH/e.boxH};if(this.m||this._windowMath(),!this.m)return null;let t=this._inputDpr();return{left:this.m.elementClientX+this.m.mouseOffsetX,top:this.m.elementClientY+this.m.mouseOffsetY,width:this.m.frameW/this.m.mouseMultiX,height:this.m.frameH/this.m.mouseMultiY,scaleX:this.m.mouseMultiX*t,scaleY:this.m.mouseMultiY*t}}_screenStreamBox(){if(this._chromeInsetX==null)return null;let e=this._streamBox();return!e||!(e.scaleX>0)||!(e.scaleY>0)?null:{originX:(window.screenX||0)+this._chromeInsetX+e.left,originY:(window.screenY||0)+this._chromeInsetY+e.top,scaleX:e.scaleX,scaleY:e.scaleY}}_publishScreenGeometry(){if(!this._layout||this.isSharedMode)return;let e=this._screenStreamBox();if(!e)return;let t=this._layout.own;Math.abs(t.originX-e.originX)<1&&Math.abs(t.originY-e.originY)<1&&Math.abs(t.scaleX-e.scaleX)<.001&&Math.abs(t.scaleY-e.scaleY)<.001||this.send(`vp,${e.originX.toFixed(2)},${e.originY.toFixed(2)},${e.scaleX.toFixed(4)},${e.scaleY.toFixed(4)}`)}_watchScreenGeometry(e){e&&!this._geometryTimer?(this._geometryTimer=setInterval(()=>this._publishScreenGeometry(),1e3),this._publishScreenGeometry()):!e&&this._geometryTimer&&(clearInterval(this._geometryTimer),this._geometryTimer=null)}_applySinkCoordinates(e,t,n,r,i,a){let o=this._sinkBox(n,r);if(!o)return!1;let s=o.sinkW/o.boxW,c=o.sinkH/o.boxH,l=(e-o.boxLeft)*s,u=(t-o.boxTop)*c;return this._mapToLayout(l,u,s,c,i,a)||(this.x=Math.max(0,Math.min(o.sinkW,Math.round(l))),this.y=Math.max(0,Math.min(o.sinkH,Math.round(u)))),!0}setDisplayLayouts(e,t){if(this._layout=null,!e||typeof e!=`object`){this._watchScreenGeometry(!1);return}let n=[],r=null;for(let i in e){let a=e[i];if(!a)continue;let o=Number(a.x),s=Number(a.y),c=Number(a.w),l=Number(a.h);if(!Number.isFinite(o)||!Number.isFinite(s)||!(c>0)||!(l>0))continue;let u=Number(a.scale),d={x:o,y:s,w:c,h:l,scale:Number.isFinite(u)&&u>0?u:0,originX:0,originY:0,scaleX:0,scaleY:0},f=Number(a.originX),p=Number(a.originY),m=Number(a.scaleX),h=Number(a.scaleY);Number.isFinite(f)&&Number.isFinite(p)&&m>0&&h>0&&(d.originX=f,d.originY=p,d.scaleX=m,d.scaleY=h),n.push(d),i===t&&(r=d)}if(!r||n.length<2)this._watchScreenGeometry(!1);else{for(let e=0;e<n.length;e++){let t=n[e];t.crossable=t!==r&&!this._boxesOverlap(r,t)}this._layout={own:r,rects:n,ownX:r.x,ownY:r.y,ownW:r.w,ownH:r.h},this._watchScreenGeometry(!0)}}_boxesOverlap(e,t){return!(e.scaleX>0)||!(e.scaleY>0)||!(t.scaleX>0)||!(t.scaleY>0)?!1:e.originX+1<t.originX+t.w/t.scaleX&&t.originX+1<e.originX+e.w/e.scaleX&&e.originY+1<t.originY+t.h/t.scaleY&&t.originY+1<e.originY+e.h/e.scaleY}_overNeighbor(e,t,n){return!e.crossable||!(e.scaleX>0)||!(e.scaleY>0)||!Number.isFinite(t)||!Number.isFinite(n)?!1:t>=e.originX&&t<=e.originX+e.w/e.scaleX&&n>=e.originY&&n<=e.originY+e.h/e.scaleY}_mapToLayout(e,t,n,r,i,a){let o=this._layout;if(!o||e>=0&&e<=o.ownW&&t>=0&&t<=o.ownH)return!1;let s=o.ownX+e,c=o.ownY+t,l=null,u=1/0;for(let e=0;e<o.rects.length;e++){let t=o.rects[e];if(t===o.own)continue;let n=s<t.x?t.x-s:s>t.x+t.w?s-(t.x+t.w):0,r=c<t.y?t.y-c:c>t.y+t.h?c-(t.y+t.h):0,i=n*n+r*r;i<u&&(u=i,l=t)}if(l&&this._overNeighbor(l,i,a))s=l.x+(i-l.originX)*l.scaleX,c=l.y+(a-l.originY)*l.scaleY;else if(l&&l.scale>0&&n>0&&r>0){let i=l.scale/n,a=l.scale/r;e>o.ownW?s=o.ownX+o.ownW+(e-o.ownW)*i:e<0&&(s=o.ownX+e*i),t>o.ownH?c=o.ownY+o.ownH+(t-o.ownH)*a:t<0&&(c=o.ownY+t*a)}let d=s,f=c;u=1/0;for(let e=0;e<o.rects.length;e++){let t=o.rects[e],n=t.x+t.w-1,r=t.y+t.h-1,i=s<t.x?t.x:s>n?n:s,a=c<t.y?t.y:c>r?r:c,l=s-i,p=c-a,m=l*l+p*p;m<u&&(u=m,d=i,f=a)}return this.x=Math.round(d-o.ownX),this.y=Math.round(f-o.ownY),!0}_inputDpr(){return window.manual_resolution||window.manualResolution||this.isSharedMode?1:this._streamDensity||(this.useCssScaling?1:window.devicePixelRatio||1)}_cursorDensity(){let e=this._sinkBox(ge(`videoCanvas`,`canvas`),ge(`stream`,`video`),!0);return e?Math.max(e.sinkW/e.boxW,e.sinkH/e.boxH):this._streamDensity?this._streamDensity:this.useCssScaling?1:window.devicePixelRatio||1}_refreshCursorScale(){let e=this._cursorDensity();e!==this._lastCursorDensity&&(this._lastCursorDensity=e,this.inputAttached&&(this.use_browser_cursors&&!this._trackpadMode?this._updateBrowserCursor():this._drawAndScaleCursor()))}_watchCursorScale(){typeof ResizeObserver<`u`&&(this._cursorResizeObserver=new ResizeObserver(()=>this._refreshCursorScale()),this._cursorResizeObserver.observe(this.element)),typeof MutationObserver<`u`&&(this._cursorMutationObserver=new MutationObserver(()=>this._refreshCursorScale())),this.listeners.push(K(window,`resize`,this._refreshCursorScale,this));for(let e of[`stream`,`videoCanvas`]){let t=document.getElementById(e);t&&(this._cursorResizeObserver&&this._cursorResizeObserver.observe(t),this._cursorMutationObserver&&this._cursorMutationObserver.observe(t,{attributes:!0,attributeFilter:[`width`,`height`,`style`]}),this.listeners.push(K(t,`resize`,this._refreshCursorScale,this)),this.listeners.push(K(t,`loadedmetadata`,this._refreshCursorScale,this)))}this._refreshCursorScale()}setStreamDensity(e){let t=e!==null&&Number.isFinite(e)&&e>0?e:null;this._streamDensity!==t&&(this._streamDensity=t,this._windowMath(),this._refreshCursorScale())}_pointerScale(){if(this._pointerScaleFrame)return this._pointerScaleFrame;let e=this._streamBox(),t=e?{x:e.scaleX,y:e.scaleY}:{x:this._inputDpr(),y:this._inputDpr()};return typeof window.requestAnimationFrame==`function`&&(this._pointerScaleFrame=t,window.requestAnimationFrame(()=>{this._pointerScaleFrame=null})),t}_quantizeRelative(e,t){if(this._relCarryX+=e,this._relCarryY+=t,!Number.isFinite(this._relCarryX)||!Number.isFinite(this._relCarryY))return this._relCarryX=0,this._relCarryY=0,[0,0];let n=Math.round(this._relCarryX),r=Math.round(this._relCarryY);return this._relCarryX-=n,this._relCarryY-=r,[n,r]}_relativeToServer(e,t){let n=this._pointerScale();return this._quantizeRelative(e*n.x,t*n.y)}_calculateTouchCoordinates(e){this._noteScreenAnchor(e),this._updateCursorPosition(e.clientX,e.clientY),this._latestMouseX=e.clientX,this._latestMouseY=e.clientY;let t=this._inputDpr(),n=ge(`videoCanvas`,`canvas`),r=ge(`stream`,`video`);if(!this._applySinkCoordinates(e.clientX,e.clientY,n,r,e.screenX,e.screenY)){if(this.m||this._windowMath(),this.m){let n=this._clientToServerX(e.clientX)*t,r=this._clientToServerY(e.clientY)*t;this._mapToLayout(n,r,this.m.mouseMultiX*t,this.m.mouseMultiY*t,e.screenX,e.screenY)||(this.x=Math.round(n),this.y=Math.round(r))}else this.x=Math.round(e.clientX*t),this.y=Math.round(e.clientY*t)}}_sendMouseState(){this._flushCoalescedMouseMove(),this._isStreamLocked()?this._sendPointer([`m2`,0,0,this.buttonMask,0],!1):this._sendPointer([`m`,this.x,this.y,this.buttonMask,0],!1)}setTrackpadMode(e){let t=!!e;this._trackpadMode!==t&&(console.log(`Input: Trackpad mode ${t?`enabled`:`disabled`}.`),this._trackpadMode=t,t?this._startPointerEcho():this._stopPointerEcho(),this._resetPointerState(),this._trackpadMode?(this.element.style.setProperty(`cursor`,`none`,`important`),this.element.style.cursor=`default`):this.use_browser_cursors?(this.cursorDiv.style.display=`none`,this._updateBrowserCursor()):(this.element.style.setProperty(`cursor`,`none`,`important`),this.cursorDiv.style.display=`none`))}resumePointerEcho(){this._trackpadMode&&this._startPointerEcho()}_startPointerEcho(){this._echo=null,this._echoDeltas=[],this._placeEchoCursor(),this._echoAsking||(this._echoAsking=!0,queueMicrotask(()=>{this._echoAsking=!1,this._trackpadMode&&(this.send(`_pointer_echo,1`),clearTimeout(this._echoTimer),this._echoTimer=setTimeout(()=>{this._echoTimer=null,this._trackpadMode&&!this._echo&&this._compositeCursor()},H),!this._cursorImageBitmap&&this._cursorBase64Data&&this._cursorBitmapFromBase64(this._cursorBase64Data).then(e=>{!this._cursorImageBitmap&&this._trackpadMode&&(this._cursorImageBitmap=e,this._drawAndScaleCursor())},()=>{}))}))}_stopPointerEcho(){clearTimeout(this._echoTimer),this._echoTimer=null,this._echo=null,this._echoDeltas=[],this.send(`_pointer_echo,0`),this._echoComposited&&(this._echoComposited=!1,this.send(`SET_NATIVE_CURSOR_RENDERING,0`))}_compositeCursor(){this._echoComposited=!0,this._echoDeltas=[],this.send(`SET_NATIVE_CURSOR_RENDERING,1`),this._placeEchoCursor()}onPointerEcho(e){if(!this._trackpadMode)return;let t=e.split(`,`);if(t[1]===`none`){clearTimeout(this._echoTimer),this._echoTimer=null,this._compositeCursor();return}let[n,r,i,a]=t.slice(2,6).map(Number);t.length<6||![n,r,i,a].every(Number.isFinite)||(clearTimeout(this._echoTimer),this._echoTimer=null,this._echoComposited&&(this._echoComposited=!1,this.send(`SET_NATIVE_CURSOR_RENDERING,0`)),this._echo={display:t[1],x:n,y:r,scale:i>0?i:1,seq:a,maxX:1/0,maxY:1/0},this._echoDeltas=this._echoDeltas.filter(e=>e[0]>a),this._placeEchoCursor())}_echoStep(e,t,n,r){let i=this._echo;return[Math.min(Math.max(e+n*i.scale,0),i.maxX),Math.min(Math.max(t+r*i.scale,0),i.maxY)]}_placeEchoCursor(){let e=this._echo,t=this._trackpadMode&&e&&!this._echoComposited&&this.inputAttached&&this._cursorImageBitmap&&e.display===this.displayId?this._streamBox():null;if(!t||!(t.scaleX>0)||!(t.scaleY>0)){this.cursorDiv.style.display!==`none`&&(this.cursorDiv.style.display=`none`);return}e.maxX=Math.max(0,t.width*t.scaleX-1),e.maxY=Math.max(0,t.height*t.scaleY-1);let n=e.x,r=e.y;for(let[,e,t]of this._echoDeltas)[n,r]=this._echoStep(n,r,e,t);this.cursorDiv.style.display!==`block`&&(this.cursorDiv.style.display=`block`),this._updateCursorPosition(t.left+n/t.scaleX,t.top+r/t.scaleY)}setRawPointerMotion(t){let n=!!t;if(e.rawPointerMotion===n||(e.rawPointerMotion=n,console.log(`Input: Raw pointer motion ${n?`enabled`:`disabled`}.`),typeof document>`u`||!this._isStreamLocked()))return;let r=document.pointerLockElement;this._requestPointerLock(r,()=>{document.pointerLockElement===r&&this._requestPointerLock(r,()=>{},()=>{})},e=>{console.warn(`Input: pointer lock did not take the raw motion change:`,e)})}setShortcutsEnabled(e){this.shortcutsEnabled=!!e}setMacCmdAsCtrl(t){let n=!!t;if(e.macCmdAsCtrl!==n){e.macCmdAsCtrl=n,console.log(`Input: macOS Command sent as ${n?`Control`:`Super`}.`);for(let e of[`MetaLeft`,`MetaRight`])this._keyDownList[e]===W.XK_Control_L&&this._sendKeyEvent(W.XK_Control_L,e,!1)}}setMacCtrlClickAsRightClick(t){let n=!!t;e.macCtrlClickAsRightClick!==n&&(e.macCtrlClickAsRightClick=n,console.log(`Input: macOS Control-click sent as ${n?`a right click`:`Control and a left click`}.`))}async setUseBrowserCursors(e){let t=!!e;this.use_browser_cursors!==t&&(console.log(`Input: Use browser cursors ${t?`enabled`:`disabled`}.`),this.use_browser_cursors=t,this._trackpadMode?this.element.style.setProperty(`cursor`,`none`,`important`):this.use_browser_cursors?(this.cursorDiv.style.display=`none`,this._updateBrowserCursor()):(this.element.style.setProperty(`cursor`,`none`,`important`),this._cursorBase64Data&&!this._cursorImageBitmap&&(this._cursorImageBitmap=await this._cursorBitmapFromBase64(this._cursorBase64Data)),this._cursorImageBitmap?(this.cursorDiv.style.display=`block`,this._drawAndScaleCursor()):this.cursorDiv.style.display=`none`))}_handleTouchEvent(e){if(this._trackpadMode){this._handleTrackpadEvent(e);return}if(this._targetHasClass(e.target,Ct))return;if(wn(e.changedTouches)){this.element.contains(C(e.target))&&e.preventDefault();return}if(!this._guac_markEvent(e))return;let t=e.type,n=e.timeStamp,r=!1,i=!1,a=this._TAP_THRESHOLD_DISTANCE_SQ;if(t===`touchstart`){this._forgetLiftedTouches(this._activeTouches,e),this.use_browser_cursors||(this.cursorDiv.style.display=`block`);for(let t=0;t<e.changedTouches.length;t++){let r=e.changedTouches[t];this._activeTouches.has(r.identifier)||(this._activeTouches.set(r.identifier,{startX:r.clientX,startY:r.clientY,currentX:r.clientX,currentY:r.clientY,startTime:n,identifier:r.identifier,longPressCompleted:!1}),t===0&&this._calculateTouchCoordinates(r))}let t=this._activeTouches.size;if(t>1)for(let e of this._activeTouches.values())e.shared=!0;if(t===1&&!this._isTwoFingerGesture){r=!0;let[e]=this._activeTouches.keys(),t=this._activeTouches.get(e),i={clientX:t.currentX,clientY:t.currentY};this._calculateTouchCoordinates(i),t&&!t.longPressCompleted&&this._armLongPress(e,n)}else{if(this._longPressTimer&&=(clearTimeout(this._longPressTimer),null),t===2){this.use_browser_cursors||(this.cursorDiv.style.visibility=`hidden`),this._isTwoFingerGesture=!0,this._activeTouchIdentifier=null;let[e,t]=this._activeTouches.values();this._twoFingerStart(e.currentX,e.currentY,t.currentX,t.currentY),(this.buttonMask&1)==1&&(this.buttonMask&=-2),r=!0}else t>2&&(this._isTwoFingerGesture&&=!1,this._activeTouchIdentifier!==null&&(this.buttonMask&=-2,this._sendMouseState(),this._activeTouchIdentifier=null));t!==1&&(this._longPressTouchIdentifier=null)}}else if(t===`touchmove`)for(let t=0;t<e.changedTouches.length;t++){let n=e.changedTouches[t],r=this._activeTouches.get(n.identifier);if(r&&(r.currentX=n.clientX,r.currentY=n.clientY,this._longPressTimer&&n.identifier===this._longPressTouchIdentifier)){let e=r.currentX-r.startX,t=r.currentY-r.startY;e*e+t*t>=At&&(clearTimeout(this._longPressTimer),this._longPressTimer=null)}}if(this._isTwoFingerGesture&&this._activeTouches.size===2){r=!0;let[e,t]=this._activeTouches.values();this._twoFingerMove(e.currentX,e.currentY,t.currentX,t.currentY)}else if(this._activeTouches.size===1){let[e]=this._activeTouches.keys(),t=this._activeTouches.get(e);if(this._activeTouchIdentifier===e)this._calculateTouchCoordinates({clientX:t.currentX,clientY:t.currentY}),this._sendMouseState(),i=!0,r=!0;else if(this._activeTouchIdentifier===null&&!t.longPressCompleted){let n=t.currentX-t.startX,o=t.currentY-t.startY;n*n+o*o>=a&&(this._longPressTimer&&e===this._longPressTouchIdentifier&&(clearTimeout(this._longPressTimer),this._longPressTimer=null),this._activeTouchIdentifier=e,this._calculateTouchCoordinates({clientX:t.currentX,clientY:t.currentY}),this.buttonMask|=1,this._sendMouseState(),i=!0),r=!0}}if(this._activeTouchIdentifier!==null&&!i&&this._activeTouches.size>0)r=!0;else if(t===`touchend`||t===`touchcancel`){let t=e.changedTouches;for(let e=0;e<t.length;e++){let i=t[e],o=i.identifier,s=this._activeTouches.get(o);if(!s)continue;if(this._longPressTimer&&o===this._longPressTouchIdentifier&&(clearTimeout(this._longPressTimer),this._longPressTimer=null),s.longPressCompleted){this._activeTouches.delete(o),o===this._longPressTouchIdentifier&&(this._longPressTouchIdentifier=null),r=!0;continue}s.currentX=i.clientX,s.currentY=i.clientY;let c=n-s.startTime,l=s.currentX-s.startX,u=s.currentY-s.startY,d=l*l+u*u;this._isTwoFingerGesture||(this._activeTouchIdentifier===null&&this._activeTouches.size===1&&this._activeTouches.has(o)?c<(s.shared?this._TAP_MAX_DURATION:kt)&&d<a?(this._calculateTouchCoordinates(i),this.buttonMask|=1,this._sendMouseState(),r=!0,setTimeout(()=>{this.buttonMask&=-2,this._sendMouseState()},10)):o===this._longPressTouchIdentifier&&n-this._longPressSince>=kt&&d<At&&(this._calculateTouchCoordinates(i),this._longPressClick(),r=!0):o===this._activeTouchIdentifier&&(this._calculateTouchCoordinates(i),this.buttonMask&=-2,this._sendMouseState(),this._activeTouchIdentifier=null,r=!0)),this._activeTouches.delete(o),o===this._longPressTouchIdentifier&&(this._longPressTouchIdentifier=null)}{let e=this._activeTouches.size;if(this._isTwoFingerGesture&&e<2&&(!this._trackpadMode&&!this.use_browser_cursors&&(this.cursorDiv.style.visibility=`visible`),this._isTwoFingerGesture=!1,this._twoFinger=null),e===0&&(this._activeTouchIdentifier=null,this._isTwoFingerGesture=!1,this._twoFinger=null,this._longPressTimer&&=(clearTimeout(this._longPressTimer),null),this._longPressTouchIdentifier=null),e>0&&this._longPressTouchIdentifier&&!this._activeTouches.has(this._longPressTouchIdentifier)&&(this._longPressTimer&&clearTimeout(this._longPressTimer),this._longPressTimer=null,this._longPressTouchIdentifier=null),e===1){let[e]=this._activeTouches.keys();if(this._longPressTouchIdentifier!==e){this._longPressTimer&&clearTimeout(this._longPressTimer),this._longPressTimer=null,this._longPressTouchIdentifier=null;let t=this._activeTouches.get(e);if(t&&!t.longPressCompleted){let r={clientX:t.currentX,clientY:t.currentY,identifier:e};this._calculateTouchCoordinates(r),this._armLongPress(e,n)}}}else e!==1&&(this._longPressTimer&&clearTimeout(this._longPressTimer),this._longPressTimer=null,this._longPressTouchIdentifier=null)}}r&&this.element.contains(C(e.target))&&e.preventDefault()}_armLongPress(e,t){let n=this.x,r=this.y;this._longPressTouchIdentifier=e,this._longPressSince=t;let i=(t,a)=>{let o=performance.now()+t;this._longPressTimer=setTimeout(()=>{if(this._longPressTimer=null,!a||performance.now()-o>jt){i(jt,!0);return}let t=this._activeTouches.get(e);if(!t||t.longPressCompleted||this._longPressTouchIdentifier!==e||this._activeTouches.size!==1||this._isTwoFingerGesture||this._activeTouchIdentifier!==null)return;let s=t.currentX-t.startX,c=t.currentY-t.startY;s*s+c*c>=At||(t.longPressCompleted=!0,this.x=n,this.y=r,this._longPressClick())},t)};this._longPressTimer&&clearTimeout(this._longPressTimer),i(700,!1)}_longPressClick(){this.buttonMask|=4,this._sendMouseState(),setTimeout(()=>{this.buttonMask&4&&(this.buttonMask&=-5,this._sendMouseState())},50)}_twoFingerStart(e,t,n,r){let i=(e+n)/2,a=(t+r)/2,o=Math.hypot(e-n,t-r);this._twoFinger={x:i,y:a,x0:i,y0:a,span:o,span0:o,kind:null,rail:null,accX:0,accY:0,zoom:0}}_twoFingerMove(e,t,n,r){let i=this._twoFinger;if(!i)return;let a=(e+n)/2,o=(t+r)/2,s=Math.hypot(e-n,t-r);if(i.kind===null){let e=Math.abs(a-i.x0),t=Math.abs(o-i.y0),n=Math.hypot(e,t),r=Math.abs(s-i.span0);if(Math.max(n,r)<tn)return;r>n?i.kind=`pinch`:(i.kind=`scroll`,i.rail=t>=2*e?`y`:e>=2*t?`x`:`xy`)}if(i.kind===`pinch`){i.span>0&&s>0&&(i.zoom+=Math.log(s/i.span)/Math.log(nn)),i.span=s;let e=Math.trunc(i.zoom);i.zoom-=e,this._sendZoomNotches(e)}else i.rail!==`x`&&(i.accY+=i.y-o),i.rail!==`y`&&(i.accX+=i.x-a),i.x=a,i.y=o,i.accY=this._drainScrollNotches(i.accY,!0),i.accX=this._drainScrollNotches(i.accX,!1)}_drainScrollNotches(e,t){let n=Math.trunc(e/en);if(n===0)return e;let r=e-n*en,i=n>0;for(n=Math.abs(n);n>0;){let e=Math.min(n,this._scrollMagnitude);t?this._triggerMouseWheel(i?`down`:`up`,e):this._triggerHorizontalMouseWheel(i?`right`:`left`,e),n-=e}return r}_sendZoomNotches(e){if(e===0)return;let t=W.XK_Control_L,n=!this._keysymHeld(t,W.XK_Control_R);n&&this.send(`kd,`+t);let r=Math.abs(e);for(;r>0;){let t=Math.min(r,this._scrollMagnitude);this._triggerMouseWheel(e>0?`up`:`down`,t),r-=t}n&&this.send(`ku,`+t)}_triggerMouseWheel(e,t){t=Math.max(1,Math.round(t));let n=1<<(e===`up`?4:3),r=this.buttonMask&~n;this._sendPointer([`m2`,0,0,r,t],!1),this._sendPointer([`m2`,0,0,r|n,t],!1),this._sendPointer([`m2`,0,0,this.buttonMask,t],!1)}_triggerHorizontalMouseWheel(e,t){t=Math.max(1,Math.round(t));let n=1<<(e===`left`?6:7);this._sendPointer([`m2`,0,0,this.buttonMask|n,t],!1),this._sendPointer([`m2`,0,0,this.buttonMask,t],!1)}_isDiscreteWheel(){for(var e=[],t=[];!this._queue.isEmpty();){var n=this._queue.dequeue();n>0&&(t.push(n),e.push(Math.trunc(n)))}if(e.length<2)return!0;if(this._isLinuxBlink()){if(t.every(e=>this._isBlinkWheelStep(e)))return!0;if(t.some(e=>!Number.isInteger(e)))return!1}var r=Math.min.apply(null,e);if(r<It)return!1;for(var i=0;i<e.length;i++){var a=e[i]/r;if(Math.abs(a-Math.round(a))>.15)return!1}return!0}_isLinuxBlink(){return G.isLinux()&&!/Android/.test(navigator.userAgent)&&!G.isFirefox()&&!G.isSafari()}_isBlinkWheelStep(e){if(!this._isLinuxBlink())return!1;let t=e/Bt,n=Math.round(t);return e===0||n!==0&&Math.abs(t-n)<Vt}_isDetentWheel(e){return G.isMacDesktop()?e.deltaMode===0?G.isFirefox()?!1:Number.isInteger(e.deltaX)&&Number.isInteger(e.deltaY)?e.shiftKey&&e.deltaY===0&&e.deltaX!==0&&e.deltaX%Rt===0:!0:e.deltaMode===1:!1}_webKitGtkWheelNotches(e){if(e.deltaMode!==0||!G.isSafari()||!G.isLinux())return null;let t=[window.innerHeight,window.innerWidth].map(e=>Math.floor(e**(2/3))),n=(e,n)=>{if(!e&&!n)return 0;if(!e||!n||Math.sign(e)===Math.sign(n))return null;let r=Math.abs(n)/Ht,i=Math.abs(e)/r;return t.some(e=>e>0&&Math.abs(i-e)<=1)?Math.sign(e)*r:null},r=n(e.deltaY,e.wheelDeltaY),i=n(e.deltaX,e.wheelDeltaX);return i===null||r===null||!i&&!r?null:{x:i,y:r}}_addWheelNotches(e,t){if(e){let t=e<0?`up`:`down`;t!==this._wheelDirY&&(this._wheelAccumY=0,this._wheelDirY=t),this._wheelAccumY+=Math.abs(e),this._emitWheelY()}if(t){let e=t<0?`left`:`right`;e!==this._wheelDirX&&(this._wheelAccumX=0,this._wheelDirX=e),this._wheelAccumX+=Math.abs(t),this._emitWheelX()}}_resetWheelLearning(){for(this._smallestDeltaY=1e4,this._smallestLineDeltaY=1e4,this._allowThreshold=!0,this._wheelClassified=!1;!this._queue.isEmpty();)this._queue.dequeue();this._pinchCarry=0}_mouseWheelWrapper(e){let t=performance.now();if(t-this._lastWheelEventTs>1e3&&this._resetWheelLearning(),this._lastWheelEventTs=t,e.ctrlKey&&!this._keysymHeld(W.XK_Control_L,W.XK_Control_R)){this._pinchWheel(e),e.preventDefault();return}if(this._isDetentWheel(e)){e.deltaY!==0&&this._triggerMouseWheel(e.deltaY<0?`up`:`down`,1),e.deltaX!==0&&this._triggerHorizontalMouseWheel(e.deltaX<0?`left`:`right`,1),e.preventDefault();return}let n=this._webKitGtkWheelNotches(e);n?(this._addWheelNotches(n.y,n.x),e.preventDefault()):e.deltaMode===0?(Math.trunc(e.deltaY)!==0&&this._queue.size()<4&&this._queue.enqueue(Math.abs(e.deltaY)),this._queue.size()==4&&(this._allowThreshold=!this._isDiscreteWheel(),this._wheelClassified=!0),this._mouseWheel(e),e.preventDefault()):(this._mouseWheel(e),e.preventDefault())}_geckoLinesPerNotch(){return G.isLinux()||G.isWindows()?6:Lt}_wheelNotches(e,t){if(t===1){let t=Math.abs(e);return t===0?0:Number.isInteger(t)?(t<this._smallestLineDeltaY&&(this._smallestLineDeltaY=t),t/this._smallestLineDeltaY):t/(this._smallestLineDeltaY<1e4?this._smallestLineDeltaY:this._geckoLinesPerNotch())}let n=Math.abs(Math.trunc(e));return n===0?0:t===2?Math.max(1,n):(n<this._smallestDeltaY&&(this._smallestDeltaY=n),this._isBlinkWheelStep(e)&&!(this._wheelClassified&&this._allowThreshold)?Math.round(Math.abs(e)/Bt)*Bt/zt:this._allowThreshold?n/100:n/this._smallestDeltaY)}_wheelNotchesX(e,t){let n=Math.abs(e);return n===0?0:t===0?n/100:n}_accumulateWheelY(e){if(e.deltaY===0)return;let t=e.deltaY<0?`up`:`down`;t!==this._wheelDirY&&(this._wheelAccumY=0,this._wheelDirY=t),this._wheelAccumY+=this._wheelNotches(e.deltaY,e.deltaMode)}_accumulateWheelX(e){if(e.deltaX===0)return;let t=e.deltaX<0?`left`:`right`;t!==this._wheelDirX&&(this._wheelAccumX=0,this._wheelDirX=t),this._wheelAccumX+=this._wheelNotchesX(e.deltaX,e.deltaMode)}_emitWheelY(){let e=Math.floor(this._wheelAccumY);if(!(e<1))for(this._wheelAccumY-=e;e>0;){let t=Math.min(e,this._scrollMagnitude);this._triggerMouseWheel(this._wheelDirY,t),e-=t}}_emitWheelX(){let e=Math.floor(this._wheelAccumX);if(!(e<1))for(this._wheelAccumX-=e;e>0;){let t=Math.min(e,this._scrollMagnitude);this._triggerHorizontalMouseWheel(this._wheelDirX,t),e-=t}}_pinchWheel(e){let t;if(e.deltaMode===0&&Math.abs(e.deltaY)<U)this._pinchCarry+=-e.deltaY/(100*Math.log(nn)),t=Math.trunc(this._pinchCarry),this._pinchCarry-=t;else{let n=this._wheelNotches(e.deltaY,e.deltaMode);t=-Math.sign(e.deltaY)*Math.max(1,Math.round(n))}this._sendZoomNotches(t)}setFingerScroll(e){let t=!!e;this.fingerScroll!==t&&(t||this._endFingerScroll(),this.fingerScroll=t)}_fingerScroll(e){let t=this._pointerScale(),n=this._fingerAxisScale(e),r=e.deltaX*t.x*n,i=e.deltaY*t.y*n;if(r===0&&i===0)return;this.send(`sf,${r.toFixed(2)},${i.toFixed(2)}`);let a=this._fingerEndMs(Math.hypot(e.deltaX*n,e.deltaY*n));clearTimeout(this._fingerScrollTimer),this._fingerScrollTimer=setTimeout(()=>this._endFingerScroll(),a)}_fingerEndMs(e){let t=performance.now(),n=this._fingerScrollTimer===null?B:Math.max(t-this._fingerScrollAt,B);return this._fingerScrollAt=t,G.isLinux()&&!/Android/.test(navigator.userAgent)&&e/n>=z?Jt:qt}_fingerAxisScale(e){if(!G.isLinux()||/Android/.test(navigator.userAgent))return 1;if(G.isFirefox())return Ut/Wt;if(!G.isSafari())return 1;let t=Math.abs(e.deltaY)>=Math.abs(e.deltaX),n=Math.abs((t?e.wheelDeltaY:e.wheelDeltaX)||0);return Ut/((n?Math.abs(t?e.deltaY:e.deltaX)*120/n:0)>10?Kt:Gt)}_endFingerScroll(){this._fingerScrollTimer!==null&&(clearTimeout(this._fingerScrollTimer),this._fingerScrollTimer=null,this.send(`sfe`))}_isFingerScroll(e){if(!this.fingerScroll||e.deltaMode!==0)return!1;if(this._fingerScrollTimer!==null)return!0;if(this._wheelClassified)return this._allowThreshold;if(this._isLinuxBlink()){if(this._isBlinkWheelStep(e.deltaX)&&this._isBlinkWheelStep(e.deltaY))return!1;if(!Number.isInteger(e.deltaX)||!Number.isInteger(e.deltaY))return!0}return Math.abs(e.deltaX)<It&&Math.abs(e.deltaY)<It}_mouseWheel(e){this._isFingerScroll(e)?this._fingerScroll(e):(this._accumulateWheelY(e),this._emitWheelY(),this._accumulateWheelX(e),this._emitWheelX())}_contextMenu(e){this.element.contains(C(e.target))&&e.preventDefault()}_streamLockTargets(){let e=[`videoCanvas`,`videoWorkerCanvas`,`videoStream`,`stream`].map(e=>document.getElementById(e));return e.push(this.element),e.filter(e=>e!=null)}_isStreamLocked(){let e=document.pointerLockElement;return e==null?!1:e===this.element||this._streamLockTargets().includes(e)}_pointerLock(){this._relCarryX=0,this._relCarryY=0,this._isStreamLocked()?(this.send(`p,1`),this.send(`SET_NATIVE_CURSOR_RENDERING,1`),this.cursorDiv.style.visibility=`hidden`):(this.send(`p,0`),this.send(`SET_NATIVE_CURSOR_RENDERING,0`),this.resetKeyboard(),this.cursorDiv.style.visibility=`visible`)}_windowMath(){this._pointerScaleFrame=null;let e=this.element.getBoundingClientRect(),t=e.width,n=e.height,r=this.element.offsetWidth,i=this.element.offsetHeight;if(t<=0||n<=0||r<=0||i<=0){this.m=null;return}let a=t/r,o=n/i,s=Math.min(a,o),c=r*s,l=i*s,u=(t-c)/2,d=(n-l)/2,f=c>0?r/c:1,p=l>0?i/l:1;this.m={mouseMultiX:f,mouseMultiY:p,mouseOffsetX:u,mouseOffsetY:d,elementClientX:e.left,elementClientY:e.top,frameW:r,frameH:i}}_clientToServerX(e){return this.m?(e-this.m.elementClientX-this.m.mouseOffsetX)*this.m.mouseMultiX:0}_clientToServerY(e){return this.m?(e-this.m.elementClientY-this.m.mouseOffsetY)*this.m.mouseMultiY:0}_encodeGamepadId(e){let t=String(e||`Gamepad`).replace(/[\u0100-\uffff]/g,`?`);try{return btoa(t)}catch{return btoa(`Gamepad`)}}_gamepadIndex(e=0){let t=this.controllerSlots,n=t?t[e]-1:e===0?this.playerIndex:null;return Number.isInteger(n)&&n>=0?n:null}_gamepadIndexOf(e){let t=this.gamepadManager?this.gamepadManager.drivenPosition(e):0;return t<0?null:this._gamepadIndex(t)}_gamepadConnected(e){this._gamepadIndex()!==null&&(this.gamepadManager||(this.gamepadManager=new St(e.gamepad,this._gamepadButton.bind(this),this._gamepadAxis.bind(this),this._gamepadHeartbeat.bind(this),this._gamepadActive.bind(this)),this.gamepadManager.setSlotCount(this.controllerSlots?this.controllerSlots.length:1),this.gamepadManager.setRumbleEnabled(this.gamepadRumble)),this.ongamepadconnected!==null&&this.ongamepadconnected(e.gamepad.id))}_gamepadActive(e,t,n=0){let r=this._gamepadIndex(n),i=this._gamepadAnnounced[n];delete this._gamepadAnnounced[n],i!==void 0&&(t||!e||i!==r)&&this.send(`js,d,`+i),e&&r!==null&&(this.send(`js,c,`+r+`,`+this._encodeGamepadId(e.id)+`,`+e.axes.length+`,`+e.buttons.length),this._gamepadAnnounced[n]=r)}_gamepadDisconnect(e){this.ongamepaddisconnected!==null&&this.ongamepaddisconnected(),this.gamepadManager&&e&&e.gamepad&&this.gamepadManager.padGone(e.gamepad.index)}_gamepadButton(e,t,n){let r=this._gamepadIndexOf(e);r!==null&&(this.send(`js,b,`+r+`,`+t+`,`+n),this._isSidebarOpen&&window.postMessage({type:`gamepadButtonUpdate`,gamepadIndex:r,buttonIndex:t,value:n},window.location.origin))}rumble(e,t,n,r){if(!this.gamepadManager)return;let i=this.controllerSlots;if(i&&i.length>1){let a=this.gamepadManager.drivers[i.indexOf(e+1)];a!=null&&this.gamepadManager.rumble(t,n,r,a)}else e===this._gamepadIndex()&&this.gamepadManager.rumble(t,n,r)}setGamepadRumble(e){this.gamepadRumble=!!e,this.gamepadManager&&this.gamepadManager.setRumbleEnabled(this.gamepadRumble)}stopRumble(){this.gamepadManager&&this.gamepadManager.stopRumble()}_gamepadHeartbeat(){let e=this.gamepadManager?this.gamepadManager.drivers.length:1;for(let t=0;t<e;t++){if(t>0&&this.gamepadManager.drivers[t]===null)continue;let e=this._gamepadIndex(t);e!==null&&this.send(`js,h,`+e)}}_gamepadAxis(e,t,n){let r=this._gamepadIndexOf(e);if(r!==null){if(navigator.userAgent.toLowerCase().includes(`firefox`)){if(t===4){let e=(n+1)/2;this.send(`js,b,`+r+`,6,`+e);return}if(t===5){let e=(n+1)/2;this.send(`js,b,`+r+`,7,`+e);return}}this.send(`js,a,`+r+`,`+t+`,`+n),this._isSidebarOpen&&window.postMessage({type:`gamepadAxisUpdate`,gamepadIndex:r,axisIndex:t,value:n},window.location.origin)}}_isStreamFullscreen(){let e=document.fullscreenElement;return e!==null&&e.contains(this.element)}_requestPointerLock(t,n,r){let i=e._asksRawMotion(),a=i?t.requestPointerLock({unadjustedMovement:!0}):t.requestPointerLock();a&&typeof a.catch==`function`&&a.catch(t=>{t&&t.name===`NotSupportedError`&&i?(e._rawMotionRefused=!0,n()):r(t)})}_armPointerLock(t=0,n=0){this.inputAttached&&this.gamingMode&&this._isStreamFullscreen()&&(this._isStreamLocked()||(n<Dt&&!e._viewportSettled()?requestAnimationFrame(()=>this._armPointerLock(t,n+1)):this._requestPointerLock(this.element,()=>this._armPointerLock(t,n),e=>{t<5?setTimeout(()=>this._armPointerLock(t+1,n),60):console.warn(`Pointer lock failed on fullscreen:`,e)})))}_onFullscreenChange(){this._isStreamFullscreen()?this.inputAttached&&this.gamingMode&&(this._armPointerLock(),this.requestKeyboardLock()):(this._fullscreenKeyboardLock=!1,this._setGamingMode(!1),this._isStreamLocked()&&document.exitPointerLock()),this.send(`kr`),this.resetKeyboard()}_targetHasClass(e,t){let n=w(e)?e:null;for(;n&&n.classList;){if(n.classList.contains(t))return!0;n=n.parentElement}return!1}getWindowResolution(){let e=document.body?document.body.offsetWidth:window.innerWidth,t=document.body?document.body.offsetHeight:window.innerHeight,n=window.devicePixelRatio||1,r=e*n,i=t*n;return[Math.max(1,parseInt(String(r-r%2))),Math.max(1,parseInt(String(i-i%2)))]}resize(){this._windowMath()}isInputAttached(){return this.inputAttached}attach(){if(e._attachedInstance&&e._attachedInstance!==this)try{e._attachedInstance.detach()}catch{}if(e._attachedInstance=this,this._watchCursorScale(),this._focusCompositionHost(),this.listeners.push(K(this.element,`resize`,this._windowMath,this)),this.listeners.push(K(document,`pointerlockchange`,this._pointerLock,this)),this.listeners.push(K(document,`fullscreenchange`,this._onFullscreenChange,this)),this.listeners.push(K(window,`resize`,this._windowMath,this)),this.listeners.push(K(window,`resize`,this._placeEchoCursor,this)),this.listeners.push(K(window,`gamepadconnected`,this._gamepadConnected,this)),this.listeners.push(K(window,`gamepaddisconnected`,this._gamepadDisconnect,this)),this.listeners.push(K(window,`message`,this._handleVisibilityMessage,this)),this.listeners.push(K(window,`orientationchange`,()=>{setTimeout(()=>this._windowMath(),200),setTimeout(()=>this._windowMath(),500)},this)),!this.isSharedMode)this.attach_context();else{let e=e=>e.preventDefault();this.listeners.push(K(this.element,`touchstart`,e,this)),this.listeners.push(K(this.element,`touchend`,e,this)),this.listeners.push(K(this.element,`touchmove`,e,this)),this.listeners.push(K(this.element,`touchcancel`,e,this))}this.resyncGamepads()}attach_context(){if(this.inputAttached)return;this._windowMath(),this.element.style.setProperty(`cursor`,`none`,`important`),(this._cursorImageBitmap||this._cursorBase64Data)&&(this.use_browser_cursors?this._updateBrowserCursor():(this.cursorDiv.style.display=`block`,this._drawAndScaleCursor())),this.listeners_context.push(K(window,`keydown`,this._handleKeyDown,this,!0)),this.listeners_context.push(K(window,`keyup`,this._handleKeyUp,this,!0)),this.listeners_context.push(K(window,`blur`,this.releaseInput,this)),this.listeners_context.push(K(document,`visibilitychange`,this._onVisibilityChange,this)),this.listeners_context.push(K(window,`pagehide`,this.releaseInput,this)),this.listeners_context.push(K(document,`freeze`,this.resetKeyboard,this)),this.listeners_context.push(K(this.keyboardInputAssist,`input`,this._handleMobileInput,this)),this.listeners_context.push(K(this.keyboardInputAssist,`compositionstart`,this._assistCompositionStart,this)),this.listeners_context.push(K(this.keyboardInputAssist,`compositionend`,this._assistCompositionEnd,this)),this.listeners_context.push(K(this.keyboardInputAssist,`focus`,this._assistFocusChange,this)),this.listeners_context.push(K(this.keyboardInputAssist,`blur`,this._assistFocusChange,this)),this.listeners_context.push(K(document,`mousedown`,this._handleOutsideClick,this,!0)),this.listeners_context.push(K(document,`touchstart`,this._handleOutsideClick,this,!0)),this.listeners_context.push(K(this.element,`wheel`,this._mouseWheelWrapper,this)),this.listeners_context.push(K(this.element,`contextmenu`,this._contextMenu,this));let e=this.element;this.listeners_context.push(K(e,`compositionstart`,this._compositionStart,this)),this.listeners_context.push(K(e,`compositionupdate`,this._compositionUpdate,this)),this.listeners_context.push(K(e,`compositionend`,this._compositionEnd,this)),this.listeners_context.push(K(this.element,`textInput`,this._handleTextInput,this)),this.listeners_context.push(K(this.element,`pointerdown`,this._handlePointerDown,this)),this.listeners_context.push(K(this.element,`pointermove`,this._handlePointerMove,this)),this.listeners_context.push(K(this.element,`pointerup`,this._handlePointerUp,this)),this.listeners_context.push(K(this.element,`pointercancel`,this._handlePointerUp,this)),`ontouchstart`in window&&(this.listeners_context.push(K(this.element,`touchstart`,this._handleTouchEvent,this,!1)),this.listeners_context.push(K(this.element,`touchend`,this._handleTouchEvent,this,!1)),this.listeners_context.push(K(this.element,`touchmove`,this._handleTouchEvent,this,!1)),this.listeners_context.push(K(this.element,`touchcancel`,this._handleTouchEvent,this,!1))),this.listeners_context.push(K(this.element,`mousedown`,this._mouseButtonMovement,this)),`onpointerrawupdate`in window&&(this.listeners_context.push(K(window,`pointerrawupdate`,this._handleRawPointerUpdate,this)),window.self!==window.top&&this.listeners_context.push(K(window,`pointermove`,this._checkRawPositions,this))),this.listeners_context.push(K(window,`mousemove`,this._mouseButtonMovement,this)),this.listeners_context.push(K(window,`mouseup`,this._mouseButtonMovement,this)),this.inputAttached=!0,this._isStreamFullscreen()&&this.gamingMode?(this._armPointerLock(),this.requestKeyboardLock()):this._isStreamLocked()&&this._pointerLock(),this._windowMath(),this._placeEchoCursor()}resyncGamepads(){if(this.gamepadManager){this._gamepadAnnounced={},this.gamepadManager.reannounce();return}let e;try{e=navigator.getGamepads?Array.from(navigator.getGamepads()):[]}catch{return}for(let t of e)if(t&&t.connected){this._gamepadConnected({gamepad:t});break}}detach(){e._attachedInstance===this&&(e._attachedInstance=null),this._cursorResizeObserver&&this._cursorResizeObserver.disconnect(),this._cursorMutationObserver&&this._cursorMutationObserver.disconnect(),this._lastCursorDensity=null,Dn(this.listeners),this.listeners=[],this.gamepadManager&&=(this.gamepadManager.destroy(),null),this._gamepadAnnounced={},this._watchScreenGeometry(!1),this.detach_context()}detach_context(){this._stopKeyHeartbeat(),Dn(this.listeners_context),this.listeners_context=[],this.element.style.cursor=`auto`,this.cursorDiv.style.display=`none`,this.send(`kr`),this.resetKeyboard(),this._activeTouches.clear(),this._activeTouchIdentifier=null,this._isTwoFingerGesture=!1,clearTimeout(this._trackpadReleaseTimer),this._trackpadReleaseTimer=null,this._trackpadTouches.clear(),this._trackpadGestureMode=null,this._pendingMove=null,this._rawMotionSeen=!1,this._endFingerScroll(),this._relCarryX=0,this._relCarryY=0,(this.buttonMask&1)==1&&(this.buttonMask&=-2,this._sendMouseState()),this.inputAttached=!1,this._exitPointerLock()}_exitPointerLock(){this._isStreamLocked()&&(document.exitPointerLock(),this.send(`p,0`),console.log(`remote pointer visibility to: False`))}enterFullscreen(){document.fullscreenElement===null&&document.documentElement.requestFullscreen().catch(e=>console.error(`Fullscreen request failed:`,e))}toggleGamingMode(){this.gamingMode?document.fullscreenElement===null?this._setGamingMode(!1):document.exitFullscreen().catch(e=>console.error(`Fullscreen exit failed:`,e)):this.enterGamingMode()}enterGamingMode(){if(this._setGamingMode(!0),this._focusStream(),document.fullscreenElement===null){let e=()=>{this.gamingMode&&document.fullscreenElement===null&&document.documentElement.requestFullscreen(this._gamingFullscreenOptions()).catch(e=>{console.error(`Fullscreen request failed:`,e),this._setGamingMode(!1)})};G.isFirefox()?e():this._lockOnGesture(e)}else this._armPointerLock(),navigator.keyboard&&`lock`in navigator.keyboard||document.fullscreenElement.requestFullscreen(this._gamingFullscreenOptions()).catch(()=>{this._fullscreenKeyboardLock=!1,this.requestKeyboardLock()}),this.requestKeyboardLock()}_lockOnGesture(t){let n=!1,r=()=>{n||(n=!0,t())};setTimeout(r,Et);let i=this.element;if(!this.inputAttached||!i||this._isStreamLocked()){r();return}let a=t=>{let n;try{n=t?i.requestPointerLock({unadjustedMovement:!0}):i.requestPointerLock()}catch{r();return}!n||typeof n.then!=`function`?r():n.then(()=>{this.gamingMode||this._exitPointerLock(),r()},n=>{t&&n&&n.name===`NotSupportedError`?(e._rawMotionRefused=!0,a(!1)):r()})};a(e._asksRawMotion())}_focusStream(){let e=this.element;if(!e||typeof e.focus!=`function`)return;let t=document.activeElement;t&&t!==e&&t!==document.body&&Tn(t)&&t.blur();try{e.focus({preventScroll:!0})}catch{}}_gamingFullscreenOptions(){this._fullscreenKeyboardLock=!1;let e=()=>{this._fullscreenKeyboardLock=!0};return{get keyboardLock(){return e(),`browser`}}}_setGamingMode(e){this.gamingMode!==e&&(this.gamingMode=e,e||(this.releaseKeyboardLock(),this._exitPointerLock()),this.ongamingmode&&this.ongamingmode(e))}requestKeyboardLock(){this.gamingMode&&document.fullscreenElement&&(navigator.keyboard&&`lock`in navigator.keyboard?navigator.keyboard.lock().catch(e=>{e&&e.name===`AbortError`||console.warn(`Input: the keyboard lock was refused, so Alt+Tab and the browser's shortcuts stay outside the session:`,e)}):this._fullscreenKeyboardLock||this._noticeKeyboardLockUnavailable())}_noticeKeyboardLockUnavailable(){if(e._keyboardLockNoticed)return;e._keyboardLockNoticed=!0;let t=typeof navigator<`u`&&!!navigator.brave,n=t?`keyboardLockBlockedByShields`:`keyboardLockUnavailable`,r=t?`Brave's Shields block the keyboard lock, so a single Escape leaves gaming mode. Allow the keyboard API for this site under the Shields fingerprinting controls to hold Escape instead.`:`This browser offers no keyboard lock, so a single Escape leaves gaming mode instead of reaching the session.`;console.warn(`Input: `+r),this.onnotice&&this.onnotice(n,r)}releaseKeyboardLock(){if(navigator.keyboard&&`unlock`in navigator.keyboard)try{navigator.keyboard.unlock()}catch{}}};E(Cn,`_attachedInstance`,null),E(Cn,`_nextGuacID`,0),E(Cn,`rawPointerMotion`,!G.isMacDesktop()),E(Cn,`macCmdAsCtrl`,!0),E(Cn,`macCtrlClickAsRightClick`,!1),E(Cn,`_rawMotionRefused`,!1),E(Cn,`_keyboardLockNoticed`,!1),E(Cn,`_cursorImageSetFn`,void 0);function wn(e){if(!e||e.length===0)return!1;for(let t=0;t<e.length;t++)if(e[t].touchType!==`stylus`)return!1;return!0}function Tn(e){return`blur`in e&&typeof e.blur==`function`}function En(e){return e}function K(e,t,n,r,i=!1){if(!e||typeof e.addEventListener!=`function`)return console.error(`addListener: Invalid target object`,e),null;let a=En(r?n.bind(r):n),o={capture:i,passive:!1};return e.addEventListener(t,a,o),[e,t,a,o]}function Dn(e){for(let t of e)t&&t[0]&&typeof t[0].removeEventListener==`function`&&t[0].removeEventListener(t[1],t[2],t[3]);e.length=0}var On={pad:!1,input:!1};function kn(e){if(typeof window>`u`)return;let t=window.selkiesViewerGrants??On,n={pad:e.pad??t.pad,input:e.input??t.input};window.selkiesViewerGrants&&n.pad===t.pad&&n.input===t.input||(window.selkiesViewerGrants=n,window.postMessage({type:`viewerGrants`,...n},window.location.origin))}function An(e){let{useCssScaling:t,localScale:n,manual:r,displayId:i,layouts:a,shared:o,wayland:s}=e,c=window.devicePixelRatio||1,l=t&&!r?c/(typeof n==`number`&&Number.isFinite(n)&&n>0?n:1):c;if(s||o||r||!i||i===`primary`)return l;let u=Number(a&&a.primary&&a.primary.scale);return!(u>0)||u>=l?l:Math.round(u*100)/100}var jn=[96,120,144,168,192,216,240,264,288],Mn=1080;function Nn(e){return jn.reduce((t,n)=>Math.abs(n-e)<Math.abs(t-e)?n:t)}function Pn(){let e=window.devicePixelRatio||1;return Nn(Math.round(e*4)*24)}function Fn(e,t){let n=Math.min(Number(e)||0,Number(t)||0);return n>0?Nn(96*n/Mn):Pn()}var In=4080;function Ln(e,t,n=In){let r=Math.min(1,n/e,n/t);return r<1?[Math.floor(e*r),Math.floor(t*r)]:[e,t]}function Rn(e){let{stream:t,css:n,realized:r,density:i}=e;return!t||!n||!r||!(n[0]>0)||!(n[1]>0)||t[0]!==r[0]||t[1]!==r[1]?i:Math.max(t[0]/n[0],t[1]/n[1])}function zn(e,t){return{__clipDigest:!0,byteLength:e,hash:t}}async function Bn(e){let t=await createImageBitmap(e);try{let e=document.createElement(`canvas`);return e.width=t.width,e.height=t.height,e.getContext(`2d`).drawImage(t,0,0),await new Promise((t,n)=>e.toBlob(e=>e?t(e):n(Error(`PNG encode failed`)),`image/png`))}finally{t.close()}}function Vn(){return typeof navigator<`u`&&navigator.clipboard?null:typeof window<`u`&&window.isSecureContext===!1?`this page is not a secure context, so the browser exposes no clipboard (serve it over https, or from localhost)`:`this browser exposes no clipboard API`}var Hn=`application/x-selkies-clipboard-flavours`;function Un({html:e,text:t}){let n={"text/html":e};return t&&(n[`text/plain`]=t),new TextEncoder().encode(JSON.stringify(n)).buffer}function Wn(e){return typeof e==`string`?new TextEncoder().encode(e):e}function Gn(e){let t=oe(JSON.parse(new TextDecoder().decode(e)));return{html:ce(t[`text/html`])||``,text:ce(t[`text/plain`])||``}}function Kn(e){try{return new DOMParser().parseFromString(e,`text/html`).body.textContent||``}catch{return``}}async function qn(e){let t=async()=>{let e=await navigator.clipboard.readText().catch(()=>``);return e?{kind:`text`,text:e}:null};if(!e){let e=await navigator.clipboard.readText();return e?{kind:`text`,text:e}:null}let n;try{n=await navigator.clipboard.read()}catch(e){if(pe(e)===`DataError`)return t();throw e}if(!n||n.length===0)return null;let r=n[0],i=r.types.find(e=>e.startsWith(`image/`));try{let e=r.types.includes(`text/html`)?await(await r.getType(`text/html`)).text():``;if(i&&!Kn(e).trim())return{kind:`image`,blob:await r.getType(i),mime:i};if(e)return{kind:`flavours`,html:e,text:r.types.includes(`text/plain`)?await(await r.getType(`text/plain`)).text():``};if(r.types.includes(`text/plain`)){let e=await(await r.getType(`text/plain`)).text();return e?{kind:`text`,text:e}:null}}catch(e){if(pe(e)===`DataError`)return t();throw e}return null}function Jn(e){let t=null,n=null,r=0,i=0,a=!1;function o(e){if(!e)return 0;let t=e.endsWith(`==`)?2:+!!e.endsWith(`=`);return e.length/4*3-t}function s(){t=null,n=null,r=0,i=0,a=!1}return{begin(i,o){this.reset(),n=i,r=o,t=e(i),a=!0},push(e){a&&(t.push(e),i+=o(e))},finish(){if(!a)return Promise.reject(Error(`no transfer in progress`));let e=t.finish();return s(),e},reset(){t&&t.abort(),s()},get inProgress(){return a},get mimeType(){return n},get totalSize(){return r},get receivedSize(){return i}}}function Yn(){let e=0,t=!1,n=!1;return{arm(){t=!0,n=!0,e=0},armLegacyWindow(t){e=Date.now()+t},consume(){if(n)return n=!1,!0;if(t||!e)return!1;let r=Date.now()<e;return e=0,r}}}var Xn=1e3,Zn=Symbol(`predates an explicit push`),Qn=1e4,$n=3e4;function er({isChromium:e,isSharedMode:t,canSync:n,canRead:r,binaryEnabled:i,sendClipboardData:a,clipboardSync:o,getDeferredWriteInFlight:s=null}){let c=null,l=!1,u=!1,d=0,f=-1/0;function p(){return d>0||Date.now()-f<Xn}async function m(e){let t,n=new Promise(e=>{t=e});c=n;try{await e}finally{t(),c===n&&(c=null)}}async function h(){if(window.isSecureContext&&navigator.clipboard&&!t()&&n()&&r()){if(s){let e=Date.now()+Qn;for(let t=0;t<2;t++){let t=s(),n=e-Date.now();if(!t||n<=0||(await Promise.race([t.catch(()=>{}),new Promise(e=>{setTimeout(e,n)})]),!s()))break}}await m((async()=>{try{let e=await qn(i());if(!e)return;let t=e.text,n=`text/plain`;e.kind===`image`?(t=await e.blob.arrayBuffer(),n=e.mime):e.kind===`flavours`&&(t=Un(e),n=Hn);let r=await o.localSig(t,n);if(!o.noteLocal(r)||p()||e.kind!==`image`&&o.echoes(e.text))return;let s=null;if(await a(t,n,(e,t)=>{s=t||e}),s===`clipboardSkipNotConnected`||s===`clipboardSkipSendFailed`){o.forgetLocal(r),u=!0;return}if(s)return;console.log(`Sent the local clipboard (${n}) to the session`)}catch(e){let t=pe(e),n=ue(e);t!==`NotFoundError`&&t!==`DataError`&&t!==`NotAllowedError`&&!(n&&n.includes(`not focused`))&&console.warn(`Could not read clipboard: ${String(t)} - ${String(n)}`)}})())}}async function g(e,t,n){d++,o.noteExplicit(),await m((async()=>{try{await a(typeof e==`string`||e instanceof ArrayBuffer?e:await e.arrayBuffer(),t,n)}finally{d--,f=Date.now()}})())}async function _(){if((!l||u)&&(l=!0,u=!1,e&&!t()&&document.hasFocus()&&navigator.permissions&&navigator.permissions.query))try{(await navigator.permissions.query({name:`clipboard-read`})).state===`granted`&&h()}catch{}}return{readAndSend:h,sendExplicit:g,maybeInitial:_,getSendInFlight:()=>c}}function tr(){let e=null,t=0,n=null;function r(e){return!!e&&(e.name===`NotAllowedError`||e.name===`SecurityError`)}function i(e,t){let r={promise:e,settled:!t.settled};t.settled&&t.settled.then(()=>{r.settled=!0},()=>{r.settled=!0}),n=r,e.finally(()=>{n===r&&(n=null)})}function a(n){return Promise.resolve().then(()=>n.attempt()).then(()=>Promise.resolve(n.onSuccess&&n.onSuccess()).then(()=>!0,()=>!0),i=>r(i)?(n.seq===t&&(e=n),!1):(n.onFailure&&!(i&&i.name===`AbortError`)&&n.onFailure(i),!1))}function o(){let t=e;t&&(e=null,i(a(t),t))}for(let e of[`pointerdown`,`keydown`,`focus`])window.addEventListener(e,o,!0);document.addEventListener(`visibilitychange`,()=>{document.hidden||o()},!0);function s(n,{onSuccess:r,onFailure:o,settled:s}={}){let c={attempt:n,onSuccess:r,onFailure:o,settled:s,seq:++t};e=null;let l=a(c);return i(l,c),l}return{write:s,flush:o,getInFlight:()=>n?n.promise:null,getLanding:()=>n&&n.settled?n.promise:null,hasPending:()=>!!e||!!n,issued:()=>t}}var nr=6e4;function rr({isChromium:e,writer:t,onCleared:n}){let r=null;async function i(){let e=r;if(e&&e.due&&!e.busy){e.busy=!0;try{for(let e=t.getInFlight();e;e=t.getInFlight())await e.catch(()=>{});if(r!==e||t.hasPending()||!document.hasFocus())return;let i=await navigator.permissions.query({name:`clipboard-read`});if(i.state===`denied`&&(r=null),r!==e||i.state!==`granted`)return;let a=t.issued(),o=await navigator.clipboard.readText();if(r!==e)return;if(o!==e.text){r=null;return}if(t.issued()!==a)return;await navigator.clipboard.writeText(``),r===e&&(r=null),n()}catch{}finally{e.busy=!1}}}function a(e){clearTimeout(e.timer),e.due=!0,setTimeout(i,0)}return e&&typeof window<`u`&&window.addEventListener(`focus`,()=>{r&&r.due&&i()}),{landed(t){if(!e)return;r&&clearTimeout(r.timer);let n={text:t,due:!1,busy:!1,timer:null};n.timer=setTimeout(()=>a(n),nr),r=n},holds:e=>!!r&&r.text===e,retract(){r&&a(r)}}}function ir({worker:e,clipboardSync:t,writer:n,toPng:r,canWriteLocal:i,binaryEnabled:a,onPreview:o,onImageWritten:s,onImageWriteFailed:c,isChromium:l=!1}){let u=Jn(t=>e.decodeStream(t)),d=null,f=0,p=null,m=null,h=!1,g=null,_=rr({isChromium:l,writer:n,onCleared:()=>t.forget()});function ee(){clearTimeout(m),m=setTimeout(()=>{d&&=(console.warn(`Session clipboard transfer stalled; dropping it.`),ae(d.landing,`stalled`),u.reset(),null)},$n)}function te(e){return e===`text/plain`?`text`:e===`application/x-selkies-clipboard-flavours`?`flavours`:typeof e==`string`&&e.startsWith(`image/`)?`image`:null}function v(e,t){return!t&&i()&&(e!==`image`||a())}function ne(){return typeof ClipboardItem<`u`&&typeof navigator<`u`&&!!navigator.clipboard&&!!navigator.clipboard.write}function re(e){return new DOMException(e,`AbortError`)}function ie(){let e,t,n=new Promise((n,r)=>{e=n,t=r});return n.catch(()=>{}),{promise:n,resolve:e,reject:t}}function ae(e,t){if(!(!e||e.settled||e.withdrawn)){e.withdrawn=!0;for(let n of Object.values(e.parts))n.reject(re(t))}}function y(e,r,i){ae(p,`superseded`);let a=e===`image`?[`image/png`]:e===`text`?[`text/plain`]:[`text/html`,`text/plain`],o={parts:{},settled:!1,withdrawn:!1,failed:null,localSig:null};for(let e of a)o.parts[e]=ie();let l=Promise.all(a.map(e=>o.parts[e].promise));return l.then(()=>{o.settled=!0},()=>{}),p=o,n.write(async()=>{let e={};for(let t of a)e[t]=o.parts[t].promise;try{await navigator.clipboard.write([new ClipboardItem(e)])}catch(e){throw o.withdrawn?re(`withdrawn`):o.failed?o.failed:e}},{settled:l,onSuccess:e===`image`?()=>s(r):()=>{t.noteLocal(o.localSig),i&&_.landed(o.text)},onFailure:e===`image`?c:e=>console.error(`Could not copy the session clipboard to the local one: ${e&&e.name} - ${e&&e.message}`)}),o}function b(e,n,i){if(n===`image`){let t=e.parts[`image/png`];i.mime===`image/png`?t.resolve(i.blob):r(i.blob).catch(()=>Bn(i.blob)).then(t.resolve,n=>{e.failed=n,t.reject(n)})}else n===`text`?(e.localSig=t.sig(i.text),e.text=i.text,e.parts[`text/plain`].resolve(new Blob([i.text],{type:`text/plain`}))):(e.parts[`text/html`].resolve(new Blob([i.html],{type:`text/html`})),e.parts[`text/plain`].resolve(new Blob([i.text||Kn(i.html)],{type:`text/plain`})))}function x(e,n){if(e.gen!==f&&e.landing&&e.landing.withdrawn)return;let r,i;if(e.kind===`text`){let a=typeof n.result==`string`?n.result:new TextDecoder().decode(n.result);if(r=t.shouldSend(a,`text/plain`),t.resolveServer(a,null,`text/plain`),g=e.secret&&a?a:null,o(a,!!g),i={text:a},_.holds(a)&&e.secret?r||_.landed(a):_.retract(),e.secret&&!a){ae(e.landing,`retracted`);return}}else{g=null,_.retract();let a=zn(n.byteLength,n.hash);if(r=t.shouldSend(a,e.mime),e.kind===`flavours`){let r=Gn(Wn(n.result));t.resolveServer(r.text||r.html,null,e.mime,a),o(r.text||r.html),i=r}else{let r=new Blob([Wn(n.result)],{type:e.mime});t.resolveServer(void 0,r,e.mime,a),i={blob:r,mime:e.mime}}}!r||!v(e.kind,e.cacheOnly)?ae(e.landing,`unchanged`):e.landing?b(e.landing,e.kind,i):ne()?b(y(e.kind,e.mime,e.secret),e.kind,i):e.kind===`image`?c(Error(`the local clipboard takes no images here`)):typeof navigator<`u`&&navigator.clipboard&&oe(e.kind===`text`?i.text:i.text||i.html,e.secret)}function oe(e,r){return n.write(()=>navigator.clipboard.writeText(e),{onSuccess:()=>{t.noteLocal(t.sig(e)),r&&_.landed(e)},onFailure:e=>console.error(`Could not copy the session clipboard to the local one: ${e&&e.name}`)})}function se(e,t,n){let r=h;h=!1,d&&=(ae(d.landing,`superseded`),u.reset(),null);let i=te(e);return!i||i===`image`&&!a()?null:{kind:i,mime:e,cacheOnly:t,secret:i===`text`&&!!(n||r),gen:++f,landing:null}}return{begin(e,t,n,r){let i=se(e,n,r);i&&(u.begin(e,t),v(i.kind,n)&&ne()&&(!i.secret||t)&&(i.landing=y(i.kind,e,i.secret)),d=i,ee())},push(e){d&&(u.push(e),ee())},finish(){let e=d;if(d=null,clearTimeout(m),!e||!u.inProgress)return;let t=u.totalSize;u.receivedSize===t?u.finish().then(n=>{n.byteLength===t?x(e,n):ae(e.landing,`incomplete`)}).catch(t=>{ae(e.landing,`undecodable`),console.error(`Error assembling final clipboard content:`,t)}):(console.error(`Multipart clipboard size mismatch: received ${u.receivedSize} of ${t} bytes.`),u.reset(),ae(e.landing,`incomplete`))},single(t,n,r,i){let a=se(t,r,i);a&&e.decode(n,a.kind===`text`?`text/plain`:t).then(e=>x(a,e),e=>console.error(`Error processing clipboard data from the session:`,e))},markSecret(){h=!0},copySecret(){return!g||typeof navigator>`u`||!navigator.clipboard?Promise.resolve(!1):oe(g,!0)},reset(){d&&ae(d.landing,`dropped`),h=!1,clearTimeout(m),u.reset(),d=null}}}var ar=262144;function or(e,t=!1){let n=!t&&e.length>262144;return{type:`clipboardContentUpdate`,text:t?``:n?e.slice(0,ar):e,truncated:n,totalLength:t?0:e.length,secret:t}}function sr(e){return e.replace(/\r\n?/g,`
`)}function cr({sendRequest:e,digestBytes:t,isChromium:n=!0,canRead:r=()=>!0}){let i=``,a=null,o=`text/plain`,s=null,c=null,l=null,u=null,d=null,f=[];function p(e,t=null){s=e,c=null,d=typeof t==`string`&&t?sr(t):null}function m(e,t){for(let n=0;n<t.length;n++)e=(e<<5)+e+t[n]|0;return e}function h(e,t){if(typeof e==`string`){let t=sr(e),n=5381;for(let e=0;e<t.length;e++)n=(n<<5)+n+t.charCodeAt(e)|0;return{full:`t:${t.length}:${n}`,legacy:null}}if(`__clipDigest`in e){let n=t||``;return{full:`b:${n}:${e.byteLength}:${e.hash}`,legacy:`b:${n}:${e.byteLength}`}}let n=null;e instanceof Uint8Array?n=[e]:e instanceof ArrayBuffer?n=[new Uint8Array(e)]:Array.isArray(e)&&(n=e.map(e=>e instanceof Uint8Array?e:new Uint8Array(e)));let r=t||``;if(n){let e=5381,t=0;for(let r of n)t+=r.length,e=m(e,r);return{full:`b:${r}:${t}:${e}`,legacy:`b:${r}:${t}`}}return{full:`b:${r}:${`byteLength`in e?e.byteLength:`size`in e?e.size:void 0}`,legacy:null}}function g(e,t){return h(e,t).full}function _(e,t){let{full:n,legacy:r}=h(e,t);return n===s||n===c?!1:r===null||r!==s&&r!==c}function ee(e,t){p(g(e,t),typeof e==`string`?e:null)}function te(e){return typeof e==`string`&&!!e&&d!==null&&sr(e)===d}async function v(e,n){return g(typeof e==`string`||!t?e:await t(e.slice(0)),n)}function ne(e){let t=l===Zn?u!==null&&e!==null&&e!==u:e===null||e!==l;return l=e,t}function re(){l!==Zn&&(u=l),l=Zn}function ie(){p(null),l=null}function ae(e){l===e&&(l=null)}function y(e,t,n,r){if(typeof e==`string`&&(i=e,p(g(e),e)),t&&(a=t,p(g(r??t,n||t.type))),n&&(o=n),f.length===0)return;let s=f;f=[];for(let n of s)if(!n.settled)try{n.wantBinary?t&&t!==n.baselineBlob?n.resolve(t):f.push(n):typeof e==`string`&&e!==n.baselineText?n.resolve(e):f.push(n)}catch{}}async function b(){if(!n||!r())return;let e=s;try{let n=await navigator.clipboard.read();for(let r of n){let n=r.types.find(e=>e!==`text/plain`);if(!n)continue;let i=await(await r.getType(n)).arrayBuffer(),a=g((t?await t(i):null)||new Uint8Array(i),n);s===e&&(c=a,l=a);return}}catch{}}function x(t){try{e()}catch{}return new Promise((e,n)=>{let r={wantBinary:!!t,resolve:e,settled:!1,baselineText:i,baselineBlob:a},o=(e,t)=>{if(r.settled)return;r.settled=!0;let n=f.indexOf(r);n!==-1&&f.splice(n,1),e(t)};r.resolve=t=>o(e,t),f.push(r),setTimeout(()=>{t&&a&&a!==r.baselineBlob?o(e,a):!t&&i&&i!==r.baselineText?o(e,i):o(n,Error(`Server clipboard request timed out with no fresh value`))},2e3)})}async function oe(e){let t;try{t=await e}catch{return}if(typeof t!=`string`||!t)return;let n=document.createElement(`textarea`);n.value=t,n.setAttribute(`readonly`,``),n.style.position=`fixed`,n.style.top=`-9999px`,n.style.left=`-9999px`,n.style.opacity=`0`,document.body.appendChild(n);try{n.focus(),n.select(),n.setSelectionRange(0,n.value.length),document.execCommand(`copy`)||console.warn(`execCommand("copy") fallback returned false.`)}catch(e){console.warn(`execCommand("copy") fallback threw: ${String(e&&pe(e))} - ${String(e&&ue(e))}`)}finally{document.body.removeChild(n)}}return{sig:g,shouldSend:_,markSynced:ee,localSig:v,noteLocal:ne,noteExplicit:re,forget:ie,forgetLocal:ae,resolveServer:y,captureLocalImageSig:b,request:x,copyViaExecCommand:oe,get lastText(){return i},echoes:te,get lastBlob(){return a},get lastMime(){return o}}}function lr({isChromium:e,clipboardSync:t,sendClipboardData:n,canSync:r,canRead:i,canWrite:a,binaryEnabled:o,getSendInFlight:s,getDeferredWriteLanding:c,hasPendingServerWrite:l,readLocalClipboard:u}){function d(){let e=document.activeElement;return!!(e&&e.id!==`overlayInput`&&(e.tagName===`INPUT`||e.tagName===`TEXTAREA`||e.tagName===`SELECT`||`isContentEditable`in e&&e.isContentEditable===!0))}let f=[],p=!1,m=null,h=-1/0,g=null;function _(){p=!1;for(let e of f.splice(0))try{let t=new KeyboardEvent(e.type,e);Object.defineProperty(t,"__selkiesClipReplay",{value:!0}),window.dispatchEvent(t)}catch{}}function ee(){for(let e=f.length-1;e>=0;e--)f[e].type===`keydown`&&f.splice(e,1);_()}let te=[`ControlLeft`,`ControlRight`,`MetaLeft`,`MetaRight`];function v(t){if(t.__selkiesClipReplay)return;let n=p&&t.type===`keyup`&&te.includes(t.code);if(t.code!==`KeyV`&&!n)return;let a=(t.ctrlKey||t.metaKey)&&!t.altKey,o=c?c():null,l=a&&t.type===`keydown`&&!t.isComposing&&r()&&i()&&!d(),v=!e&&l;if(e&&l&&!t.repeat&&u){let e=u().catch(()=>{});g=e,e.then(()=>{g===e&&(g=null)})}if((n||t.code===`KeyV`&&(a&&(s()||o||v||g)||p))&&(e&&t.preventDefault(),t.stopImmediatePropagation(),f.push(t),!p)){p=!0;let e=performance.now(),t=()=>{if(v&&h<e&&performance.now()-e<100){setTimeout(t,10);return}let n=[],r=s();r&&n.push(r),m&&n.push(m),g&&n.push(g);let i=c?c():null;if(i&&n.push(i),n.length===0){_();return}let a=1e4-(performance.now()-e);a<=0?ee():Promise.race([Promise.all(n).then(()=>`settled`,()=>`failed`),new Promise(e=>{setTimeout(()=>e(`timeout`),a)})]).then(e=>{e===`settled`?t():ee()})};v?setTimeout(t,0):t()}}function ne(e){if(r()&&(e.ctrlKey||e.metaKey)&&!e.altKey&&!e.repeat&&!d()&&(e.key||``).toLowerCase()===`c`&&a()){let e=t.request(!1),n={"text/plain":e.then(e=>new Blob([typeof e==`string`?e:t.lastText||``],{type:`text/plain`}))},r=null;try{r=navigator.clipboard.write([new ClipboardItem(n)])}catch(n){console.warn(`navigator.clipboard.write unavailable on Ctrl+C, using execCommand: ${String(n&&pe(n))}`),t.copyViaExecCommand(e)}r&&r.catch&&r.catch(n=>{console.warn(`navigator.clipboard.write rejected on Ctrl+C, using execCommand: ${n&&n.name} - ${n&&n.message}`),t.copyViaExecCommand(e)})}}function re(e){if(h=performance.now(),!r()||!i()||d()||(e.preventDefault(),l&&l()))return;let a=e.clipboardData;if(!a)return;let s=null;if(o()&&a.items)for(let e=0;e<a.items.length&&!s;e++){let t=a.items[e],n=t.kind===`file`&&t.type&&t.type.startsWith(`image/`)?t.getAsFile():null;n&&(s=n.arrayBuffer().then(e=>[e,n.type||t.type]))}if(!s){let e=a.getData(`text/plain`);if(!e)return;s=Promise.resolve([e,`text/plain`])}let c=s.then(async([e,r])=>{t.noteLocal(await t.localSig(e,r))&&(typeof e==`string`&&t.echoes(e)||await n(e,r))}).catch(e=>console.warn(`Paste could not reach the session: ${e&&e.name}`));m=c,c.finally(()=>{m===c&&(m=null)})}function ie(){window.addEventListener(`keydown`,v,!0),window.addEventListener(`keyup`,v,!0),e||(window.addEventListener(`keydown`,ne,!0),window.addEventListener(`paste`,re,!0))}function ae(){window.removeEventListener(`keydown`,v,!0),window.removeEventListener(`keyup`,v,!0),e||(window.removeEventListener(`keydown`,ne,!0),window.removeEventListener(`paste`,re,!0))}return{wire:ie,unwire:ae}}function ur(){let e=``,t=``;if(typeof window>`u`||!window.location)return{keyword:e,token:t};let n=String(window.location.hash||``).replace(/^#/,``);for(let r of n.split(`&`))if(r.startsWith(`token=`)){if(!t)try{t=new URLSearchParams(r).get(`token`)||``}catch{}}else!e&&r&&(e=`#${r}`);return{keyword:e,token:t}}function dr(){return ur().keyword}var fr=`selkies_token`,pr=`selkies`,mr=`selkies.token.`;function hr(){let e=ur().token;if(e)return e;if(typeof window>`u`||!window.location)return``;try{return new URLSearchParams(window.location.search).get(`token`)||``}catch{return``}}function gr(e){let t=Object.assign({},e||{}),n=hr();return n&&!(`Authorization`in t)&&(t.Authorization=`Bearer ${n}`),t}function _r(e){let t=``;for(let n of new TextEncoder().encode(e))t+=String.fromCharCode(n);return btoa(t).replace(/\+/g,`-`).replace(/\//g,`_`).replace(/=+$/,``)}function vr(){let{token:e}=ur();return e?[pr,mr+_r(e)]:[]}function yr(){let e=hr();if(!e||typeof document>`u`)return;let t=window.location.protocol===`https:`?`; Secure`:``;try{document.cookie=`${fr}=${encodeURIComponent(e)}; path=${Pe()}/api/; SameSite=Strict${t}`}catch{}}var br=67108864,xr=e=>e.isFile,Sr=e=>e.isDirectory;function Cr({canUpload:e=()=>!0}={}){let t=!1,n=``;function r(e){window.postMessage({type:`fileUpload`,payload:e},window.location.origin)}function i(){return t?(console.warn(`Simultaneous uploading of files with distinct upload operations is not supported yet`),r({status:`warning`,fileName:`_N/A_`,message:`Please let the ongoing upload complete.`}),!1):(t=!0,!0)}function a(e,t,n,r,i){return new Promise((a,o)=>{let s=new XMLHttpRequest;s.open(`POST`,e,!0),s.withCredentials=!0,s.setRequestHeader(`Content-Type`,`application/octet-stream`),s.setRequestHeader(`X-Upload-Path`,encodeURIComponent(t));for(let[e,t]of Object.entries(gr(r||void 0)))s.setRequestHeader(e,t);s.upload.onprogress=i,s.onload=()=>{s.status>=200&&s.status<300?a():o(Error(`upload failed (${s.status}): ${String(s.responseText||``).slice(0,160)}`))},s.onerror=()=>{o(Error(`network error uploading ${t}`))},s.send(n)})}async function o(e,t){r({status:`start`,fileName:t,fileSize:e.size});let n=(n,i)=>r({status:n,fileName:t,fileSize:e.size,...i}),i=t=>e.size>0?Math.min(100,Math.round(t/e.size*100)):0;try{let r=new URL(`api/upload`,window.location.href).href;if(e.size<=br)await a(r,t,e,null,t=>{let r=t.lengthComputable&&e.size>0?Math.min(100,Math.round(t.loaded/t.total*100)):0;n(`progress`,{progress:r})});else{let o=window.crypto&&crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random().toString(36).slice(2)}`;for(let s=0;s<e.size;){let c=Math.min(s+br,e.size),l={"X-Upload-Id":o,"X-Upload-Offset":String(s),"X-Upload-Total":String(e.size)};c>=e.size&&(l[`X-Upload-Final`]=`1`);let u=s;await a(r,t,e.slice(s,c),l,e=>{e.lengthComputable&&n(`progress`,{progress:i(u+e.loaded)})}),s=c,n(`progress`,{progress:i(s)})}}n(`progress`,{progress:100}),n(`end`)}catch(e){throw n(`error`,{message:ue(e)||`error during upload of ${t}: ${String(e)}`}),e}}function s(e){return new Promise((t,n)=>e.file(t,n))}async function c(e,t=``){let n;if(e.fullPath&&typeof e.fullPath==`string`&&e.fullPath!==e.name&&(e.fullPath.includes(`/`)||e.fullPath.includes(`\\`))?(n=e.fullPath,n.startsWith(`/`)&&(n=n.substring(1))):n=t?`${t}/${e.name}`:e.name,xr(e))try{await o(await s(e),n)}catch(e){console.error(`Error processing file ${n}: ${String(e)}`),r({status:`error`,fileName:n,message:`Error processing file: ${ue(e)||String(e)}`})}else if(Sr(e)){let t=e.createReader(),r;do{r=await new Promise((e,n)=>t.readEntries(e,n));for(let e of r)await c(e,n)}while(r.length>0)}}function l(t){if(!e()){console.log(`File upload blocked (shared/viewer session).`);return}let r=t?.detail?.directory;n=typeof r==`string`?r.replace(/^\/+|\/+$/g,``):``;let i=ge(`globalFileInput`,`input`);i?i.click():console.error(`Global file input not found!`)}async function u(a){let s=a.target;if(!he(s,`input`))return;let c=s.files,l=n;if(n=``,!e()||!c||c.length===0)s.value=``;else if(!i())s.value=``;else{console.log(`File input changed, processing ${c.length} files sequentially.`);try{for(let e=0;e<c.length;e++){let t=c[e];await o(t,l?`${l}/${t.name}`:t.name)}}catch(e){let t=`An error occurred during the file input upload process: ${ue(e)||String(e)}`;console.error(t),r({status:`error`,fileName:`N/A`,message:t})}finally{s.value=``,t=!1}}}function d(t){t.preventDefault(),t.dataTransfer.dropEffect=e()?`copy`:`none`}async function f(n){if(n.preventDefault(),n.stopPropagation(),!e())console.log(`File upload via drag-drop blocked (shared/viewer session).`);else if(i())try{let e=[],t=n.dataTransfer;if(t.items)for(let n=0;n<t.items.length;n++){let r=t.items[n];if(r.kind!==`file`)continue;let i=typeof r.webkitGetAsEntry==`function`?r.webkitGetAsEntry():null;i&&e.push(i)}else if(t.files.length>0){for(let e=0;e<t.files.length;e++)await o(t.files[e],t.files[e].name);return}try{for(let t of e)await c(t)}catch(e){r({status:`error`,fileName:`N/A`,message:`Error during sequential upload: ${ue(e)||String(e)}`})}}finally{t=!1}}return{uploadFileObject:o,handleRequestFileUpload:l,handleFileInputChange:u,handleDragOver:d,handleDrop:f}}var q="function e(e){return typeof e==`object`&&!!e}function t(e){return typeof e==`string`?e:void 0}function n(n){return e(n)?t(n.message):void 0}function r(e){return n(e)??String(e)}const i=32768,a=5381;function o(e){if(typeof e.payload!=`string`)throw Error(`${e.action} takes text`);return e.payload}function s(e){if(!(e.payload instanceof ArrayBuffer))throw Error(`${e.action} takes an ArrayBuffer`);return e.payload}function c(e){if(!(e.payload instanceof Blob))throw Error(`${e.action} takes a Blob`);return e.payload}function l(e,t){for(let n=0;n<t.length;n++)e=(e<<5)+e+t[n]|0;return e}function u(e){let t=new TextEncoder().encode(e),n=``;for(let e=0;e<t.length;e+=i){let r=t.subarray(e,e+i);n+=String.fromCharCode(...r)}return btoa(n)}function d(e){let t=atob(e),n=t.length,r=new Uint8Array(n);for(let e=0;e<n;e++)r[e]=t.charCodeAt(e);return{text:new TextDecoder().decode(r),byteLength:n}}function f(e){let t=atob(e),n=t.length,r=new Uint8Array(n);for(let e=0;e<n;e++)r[e]=t.charCodeAt(e);return r}function p(e){let t=``;for(let n=0;n<e.length;n+=i){let r=e.subarray(n,n+i);t+=String.fromCharCode(...r)}return btoa(t)}function m(e,t){let n=e.remainder+t,r=n.length-n.length%4;if(e.remainder=n.slice(r),!r)return;let i=f(n.slice(0,r));e.parts.push(i),e.bytes+=i.length,e.hash=l(e.hash,i)}function h(e){if(e.remainder){let t=f(e.remainder);e.parts.push(t),e.bytes+=t.length,e.hash=l(e.hash,t),e.remainder=``}let t=new Uint8Array(e.bytes),n=0;for(let r of e.parts)t.set(r,n),n+=r.length;return e.parts=[],t}async function g(e,t,n){let i=null;try{i=await createImageBitmap(t);let r=new OffscreenCanvas(i.width,i.height);r.getContext(`2d`).drawImage(i,0,0);let a=await r.convertToBlob({type:`image/png`});n({id:e,success:!0,result:a,mimeType:`image/png`,byteLength:a.size})}catch(t){n({id:e,success:!1,error:r(t)})}finally{i&&i.close()}}function _(e){let t=/* @__PURE__ */ new Map;return n=>{let{id:i,action:_,mimeType:v}=n;try{if(_===`DECODE_BEGIN`){t.set(i,{mimeType:v,parts:[],remainder:``,bytes:0,hash:a});return}if(_===`DECODE_CHUNK`){let e=t.get(i);e&&m(e,o(n));return}if(_===`DECODE_ABORT`){t.delete(i);return}if(_===`DECODE_END`){let n=t.get(i);if(t.delete(i),!n){e({id:i,success:!1,error:`no transfer in progress`});return}let r=h(n);n.mimeType===`text/plain`?e({id:i,success:!0,mimeType:n.mimeType,result:new TextDecoder().decode(r),byteLength:r.byteLength,hash:n.hash}):e({id:i,success:!0,mimeType:n.mimeType,result:r.buffer,byteLength:r.byteLength,hash:n.hash},[r.buffer]);return}if(_===`HASH_BYTES`){let t=new Uint8Array(s(n));e({id:i,success:!0,byteLength:t.byteLength,hash:l(a,t)});return}if(_===`REENCODE_PNG`){g(i,c(n),e);return}if(_===`ENCODE_BINARY_TO_B64`){let t=new Uint8Array(s(n));e({id:i,success:!0,result:p(t),byteLength:t.byteLength,hash:l(n.hash===void 0?a:n.hash,t)})}else if(_===`ENCODE_TEXT_TO_B64`)e({id:i,success:!0,result:u(o(n))});else if(_===`DECODE_FROM_B64`){if(v===`text/plain`){let{text:t,byteLength:r}=d(o(n));e({id:i,success:!0,result:t,mimeType:v,byteLength:r})}else{let t=f(o(n));e({id:i,success:!0,result:t.buffer,mimeType:v,byteLength:t.byteLength,hash:l(a,t)},[t.buffer])}}else e({id:i,success:!1,error:`Unknown action: ${_}`})}catch(t){e({id:i,success:!1,error:r(t)})}}}const v=_((e,t)=>{t?self.postMessage(e,t):self.postMessage(e)});self.onmessage=function(e){v(e.data)};",wr=typeof self<`u`&&self.Blob&&new Blob([`URL.revokeObjectURL(import.meta.url);`,q],{type:`text/javascript;charset=utf-8`});function Tr(e){let t;try{if(t=wr&&(self.URL||self.webkitURL).createObjectURL(wr),!t)throw``;let n=new Worker(t,{type:`module`,name:e?.name});return n.addEventListener(`error`,()=>{(self.URL||self.webkitURL).revokeObjectURL(t)}),n}catch{return new Worker(`data:text/javascript;charset=utf-8,`+encodeURIComponent(q),{type:`module`,name:e?.name})}}var Er=32768,Dr=5381;function Or(e){if(typeof e.payload!=`string`)throw Error(`${e.action} takes text`);return e.payload}function kr(e){if(!(e.payload instanceof ArrayBuffer))throw Error(`${e.action} takes an ArrayBuffer`);return e.payload}function Ar(e){if(!(e.payload instanceof Blob))throw Error(`${e.action} takes a Blob`);return e.payload}function jr(e,t){for(let n=0;n<t.length;n++)e=(e<<5)+e+t[n]|0;return e}function Mr(e){let t=new TextEncoder().encode(e),n=``;for(let e=0;e<t.length;e+=Er){let r=t.subarray(e,e+Er);n+=String.fromCharCode(...r)}return btoa(n)}function Nr(e){let t=atob(e),n=t.length,r=new Uint8Array(n);for(let e=0;e<n;e++)r[e]=t.charCodeAt(e);return{text:new TextDecoder().decode(r),byteLength:n}}function Pr(e){let t=atob(e),n=t.length,r=new Uint8Array(n);for(let e=0;e<n;e++)r[e]=t.charCodeAt(e);return r}function Fr(e){let t=``;for(let n=0;n<e.length;n+=Er){let r=e.subarray(n,n+Er);t+=String.fromCharCode(...r)}return btoa(t)}function Ir(e,t){let n=e.remainder+t,r=n.length-n.length%4;if(e.remainder=n.slice(r),!r)return;let i=Pr(n.slice(0,r));e.parts.push(i),e.bytes+=i.length,e.hash=jr(e.hash,i)}function Lr(e){if(e.remainder){let t=Pr(e.remainder);e.parts.push(t),e.bytes+=t.length,e.hash=jr(e.hash,t),e.remainder=``}let t=new Uint8Array(e.bytes),n=0;for(let r of e.parts)t.set(r,n),n+=r.length;return e.parts=[],t}async function Rr(e,t,n){let r=null;try{r=await createImageBitmap(t);let i=new OffscreenCanvas(r.width,r.height);i.getContext(`2d`).drawImage(r,0,0);let a=await i.convertToBlob({type:`image/png`});n({id:e,success:!0,result:a,mimeType:`image/png`,byteLength:a.size})}catch(t){n({id:e,success:!1,error:de(t)})}finally{r&&r.close()}}function zr(e){let t=new Map;return n=>{let{id:r,action:i,mimeType:a}=n;try{if(i===`DECODE_BEGIN`){t.set(r,{mimeType:a,parts:[],remainder:``,bytes:0,hash:Dr});return}if(i===`DECODE_CHUNK`){let e=t.get(r);e&&Ir(e,Or(n));return}if(i===`DECODE_ABORT`){t.delete(r);return}if(i===`DECODE_END`){let n=t.get(r);if(t.delete(r),!n){e({id:r,success:!1,error:`no transfer in progress`});return}let i=Lr(n);n.mimeType===`text/plain`?e({id:r,success:!0,mimeType:n.mimeType,result:new TextDecoder().decode(i),byteLength:i.byteLength,hash:n.hash}):e({id:r,success:!0,mimeType:n.mimeType,result:i.buffer,byteLength:i.byteLength,hash:n.hash},[i.buffer]);return}if(i===`HASH_BYTES`){let t=new Uint8Array(kr(n));e({id:r,success:!0,byteLength:t.byteLength,hash:jr(Dr,t)});return}if(i===`REENCODE_PNG`){Rr(r,Ar(n),e);return}if(i===`ENCODE_BINARY_TO_B64`){let t=new Uint8Array(kr(n));e({id:r,success:!0,result:Fr(t),byteLength:t.byteLength,hash:jr(n.hash===void 0?Dr:n.hash,t)})}else if(i===`ENCODE_TEXT_TO_B64`)e({id:r,success:!0,result:Mr(Or(n))});else if(i===`DECODE_FROM_B64`){if(a===`text/plain`){let{text:t,byteLength:i}=Nr(Or(n));e({id:r,success:!0,result:t,mimeType:a,byteLength:i})}else{let t=Pr(Or(n));e({id:r,success:!0,result:t.buffer,mimeType:a,byteLength:t.byteLength,hash:jr(Dr,t)},[t.buffer])}}else e({id:r,success:!1,error:`Unknown action: ${i}`})}catch(t){e({id:r,success:!1,error:de(t)})}}}var Br=!1,Vr=/^(blob|data)(:|$)/;typeof document<`u`&&document.addEventListener(`securitypolicyviolation`,e=>{e.disposition===`enforce`&&e.effectiveDirective===`worker-src`&&Vr.test(e.blockedURI)&&(Br=!0)});function Hr(){return Br}function Ur(e,t){if(typeof e.mimeType!=`string`||typeof e.byteLength!=`number`)throw Error(`the clipboard worker's ${t} reply carries no type or size`);return{mimeType:e.mimeType,byteLength:e.byteLength}}function Wr(e){if(typeof e.result!=`string`)throw Error(`the clipboard worker's encode reply carries no text`);return{result:e.result}}function Gr(e){if(typeof e.byteLength!=`number`||typeof e.hash!=`number`)throw Error(`the clipboard worker's digest reply carries no digest`);return{byteLength:e.byteLength,hash:e.hash}}function Kr(e){let{result:t}=e;if(typeof t!=`string`&&!(t instanceof ArrayBuffer))throw Error(`the clipboard worker's decode reply carries neither text nor bytes`);return{result:t,...Ur(e,`decode`),...typeof e.hash==`number`?{hash:e.hash}:{}}}var qr=class{constructor(){E(this,`worker`,void 0),E(this,`onPage`,void 0),E(this,`callbacks`,void 0),E(this,`msgId`,void 0),this.worker=null,this.onPage=null,this.callbacks=new Map,this.msgId=0}init(){if(this.worker||this.onPage)return;if(Hr()){this.runOnPage();return}let e=new Tr,t=!1;e.onmessage=e=>{t=!0,this.settle(e.data)},e.onerror=()=>{setTimeout(()=>{if(t||this.worker!==e||!Hr())return;e.terminate(),this.worker=null,this.runOnPage();let n=Array.from(this.callbacks.values());this.callbacks.clear();for(let{reject:e}of n)e(Error(`the page's Content-Security-Policy refused the clipboard worker`))},0)},this.worker=e,console.log(`Clipboard Web Worker initialized.`)}runOnPage(){this.onPage=zr(e=>{this.settle(e)}),console.warn(`The page's Content-Security-Policy refuses workers; the clipboard codec runs on the page.`)}settle(e){let{id:t,success:n,result:r,error:i,mimeType:a,byteLength:o,hash:s}=e,c=this.callbacks.get(t);c&&(this.callbacks.delete(t),n?c.resolve({result:r,mimeType:a,byteLength:o,hash:s}):c.reject(Error(i)))}post(e,t=[]){this.onPage?this.onPage(e):this.worker&&this.worker.postMessage(e,t)}terminate(){if(!this.worker&&!this.onPage)return;this.worker&&this.worker.terminate(),this.worker=null,this.onPage=null;let e=Array.from(this.callbacks.values());this.callbacks.clear();for(let{reject:t}of e){let e=Error(`Worker Terminated`);e.name=`AbortError`,t(e)}console.log(`Clipboard Web Worker terminated and pending operations aborted.`)}request(e,t=[]){return this.init(),new Promise((n,r)=>{let i=++this.msgId;this.callbacks.set(i,{resolve:n,reject:r}),this.post({id:i,...e},t)})}async encodeText(e){return Wr(await this.request({action:`ENCODE_TEXT_TO_B64`,payload:e}))}async encodeBinary(e,t){let n=await this.request({action:`ENCODE_BINARY_TO_B64`,payload:e,hash:t},[e]);return{...Wr(n),...Gr(n)}}async hashBytes(e){return Gr(await this.request({action:`HASH_BYTES`,payload:e},[e]))}async reencodePng(e){let t=await this.request({action:`REENCODE_PNG`,payload:e});if(!(t.result instanceof Blob))throw Error(`the clipboard worker's re-encode reply carries no image`);return{result:t.result,...Ur(t,`re-encode`)}}async decode(e,t){return Kr(await this.request({action:`DECODE_FROM_B64`,payload:e,mimeType:t}))}decodeStream(e){this.init();let t=++this.msgId;return this.post({id:t,action:`DECODE_BEGIN`,mimeType:e}),{push:e=>{this.post({id:t,action:`DECODE_CHUNK`,payload:e})},finish:()=>new Promise((e,n)=>{!this.worker&&!this.onPage?n(Error(`Worker Terminated`)):(this.callbacks.set(t,{resolve:e,reject:n}),this.post({id:t,action:`DECODE_END`}))}).then(Kr),abort:()=>{this.post({id:t,action:`DECODE_ABORT`})}}}},Jr=5381;async function Yr(e,t,n){try{let r=t.slice(),i=await e.encodeBinary(r.buffer,n);return{b64:i.result,hash:i.hash}}catch(e){console.warn(`Clipboard worker encode failed; falling back to main thread:`,e);let n=``;for(let e=0;e<t.length;e+=32768)n+=String.fromCharCode(...t.subarray(e,e+32768));return{b64:btoa(n),hash:void 0}}}async function Xr(e,t,{worker:n,send:r,waitDrain:i,chunkRawBytes:a,nextTid:o}){let s=t===`text/plain`,c=e.byteLength;if(c<a){let{b64:i,hash:a}=await Yr(n,e,Jr);return r(s?`cw,${i}`:`cb,${t},${i}`),a}let l=o();r(s?`cws,${l},${c}`:`cbs,${l},${t},${c}`);let u=Jr;for(let t=0;t<c;t+=a){if(i&&await i()===!1)return;let o=await Yr(n,e.subarray(t,t+a),u);u=o.hash,r(s?`cwd,${l},${o.b64}`:`cbd,${l},${o.b64}`)}return r(s?`cwe,${l}`:`cbe,${l}`),u}var Zr={de:`de`,fr:`fr`,es:`es`,it:`it`,pt:`pt`,ru:`ru`,pl:`pl`,cs:`cz`,sk:`sk`,hu:`hu`,tr:`tr`,da:`dk`,sv:`se`,nb:`no`,nn:`no`,no:`no`,fi:`fi`,nl:`nl`,ja:`jp`,ko:`kr`,el:`gr`,he:`il`,uk:`ua`,en:`us`},Qr={GB:`gb`,BR:`br`,CH:`ch`,BE:`be`};function $r(e){if(!e||typeof e!=`string`)return null;let[t,n]=e.split(`-`);if(n){let e=Qr[n.toUpperCase()];if(e)return e}return Zr[t.toLowerCase()]||null}async function ei(){try{let e=navigator.keyboard;if(e&&typeof e.getLayoutMap==`function`){let t=await e.getLayoutMap();if(t&&t.size){let e=e=>(t.get(e)||``).toLowerCase();if(e(`KeyY`)===`z`&&e(`KeyZ`)===`y`)return e(`Minus`)===`ß`?`de`:$r(navigator.language)||`de`;if(e(`KeyQ`)===`a`&&e(`KeyA`)===`q`)return`fr`;if(e(`Semicolon`)===`ñ`)return`es`;if(e(`Semicolon`)===`ò`)return`it`;if(e(`KeyY`)===`y`&&e(`KeyQ`)===`q`){if(e(`Backslash`)===`#`)return`gb`;if(e(`Semicolon`)===`;`)return`us`}}}}catch{}return $r(navigator.language)}var ti=typeof window<`u`&&typeof window.matchMedia==`function`?window.matchMedia(`(prefers-color-scheme: dark)`):null,ni=null,J=new Set;function ri(){return ni??(ti?.matches?`dark`:`light`)}var ii=ri();function ai(){let e=ri();if(e!==ii){ii=e;for(let t of J)t(e)}}function oi(e){return J.add(e),()=>{J.delete(e)}}ti?.addEventListener(`change`,ai),typeof window<`u`&&window.addEventListener(`message`,e=>{if(e.origin!==window.location.origin)return;let t=e.data;if(typeof t==`object`&&t&&t.type===`setColorScheme`){if(t.value===`light`||t.value===`dark`)ni=t.value;else if(t.value===null)ni=null;else{console.warn(`Ignoring setColorScheme with a value that names no scheme:`,t.value);return}ai()}});var si=!1,ci=e=>x(e)&&typeof e.at==`number`&&typeof e.n==`number`;function li(){if(si||typeof window>`u`)return;si=!0;let e=window.fetch.bind(window),t=`__selkiesAuthReloadChain`,n=()=>{try{let e=JSON.parse(sessionStorage.getItem(t)||`null`);if(ci(e))return e}catch{}try{let e=oe(window.history.state)[t];if(ci(e))return e}catch{}return null},r=e=>{let n=!1;try{sessionStorage.setItem(t,JSON.stringify(e)),n=!0}catch{}if(!n)try{let n=window.history.state;(n==null||typeof n==`object`&&!Array.isArray(n))&&window.history.replaceState(Object.assign({},n||{},{[t]:e}),``)}catch{}},i=0,a=n();a&&Date.now()-a.at<3e4&&(i=a.n|0);let o=!1,s=!1,c=()=>{o||i>=2?!o&&!s&&(s=!0,console.warn(`auth-guard: 401 persists after reloads; leaving the page as-is instead of looping.`)):(o=!0,r({at:Date.now(),n:i+1}),window.location.reload())},l=e=>{try{let t=typeof e==`string`||e instanceof URL?String(e):e.url;return new URL(t,window.location.href).origin===window.location.origin}catch{return!0}},u=e=>{try{return/^Bearer realm="Selkies/i.test(e.headers.get(`WWW-Authenticate`)||``)}catch{return!1}};window.__selkiesAuthReload=c,window.fetch=async(...t)=>{let n=await e(...t);return n.status===401&&l(t[0])&&!u(n)&&c(),n},window.__selkiesAuthProbe=()=>{try{window.fetch(new Request(window.location.href,{method:`HEAD`,cache:`no-store`,credentials:`same-origin`})).catch(()=>{})}catch{}}}function ui(e){let t=e=>e===null||typeof e==`string`;return x(e)&&Object.values(e).every(e=>x(e)&&t(e.hardware)&&t(e.software)&&(e.fullcolor===void 0||x(e.fullcolor))&&(e.ten_bit===void 0||x(e.ten_bit))&&(e.cbr_streams===void 0||typeof e.cbr_streams==`boolean`))}function di(e,t,n,r){if(e===`jpeg`||!t)return null;let a=t[i(e)];if(!a||!a.ten_bit)return null;let o=e=>{let t=a.ten_bit[e],n=!!(r&&a.fullcolor&&a.fullcolor[e]);return t&&t[n?`444`:`420`]?{fullcolor:n,software:e===`software`}:null};return n||!a.hardware||r&&a.fullcolor&&a.fullcolor.hardware===!1&&a.fullcolor.software?o(`software`):o(`hardware`)||o(`software`)}function fi({server:e,stored:t,parse:n=e=>e,conditional:r,isValid:i}){let a=e=>e!=null&&(!i||i(e));if(e&&e.locked)return e.value;if(t!=null){let e=n(t);if(a(e))return e}if(e&&e.overridden&&a(e.value))return e.value;let o=r?r():void 0;return a(o)?o:e?e.value:void 0}function pi(e,t,n,r){let i=fi({server:t?t[e.serverKey]:void 0,stored:r(e.storageKey),parse:e.parse,conditional:e.conditional?()=>e.conditional?.(n):void 0,isValid:e.isValid?t=>e.isValid?.(t,n)??!1:void 0})??e.fallback;return e.toUi?e.toUi(i):i}function mi(e,t,n,r){return pi(e,t,n,r)===!0}var hi={id:`hidpi`,serverKey:`use_css_scaling`,storageKey:`useCssScaling`,parse:e=>e===`true`,conditional:e=>e.manualActive?!0:void 0,fallback:!1,toUi:e=>!e,toServer:e=>!e,serialize:e=>String(!e),propagate:(e,t,n)=>n.postToCore({type:`setUseCssScaling`,value:e})},gi={id:`rate_control_mode`,serverKey:`rate_control_mode`,storageKey:`rate_control_mode`,isValid:(e,t)=>Array.isArray(t.allowedRateControl)&&t.allowedRateControl.includes(e),fallback:`cbr`,propagate:(e,t,n)=>n.postSetting({rate_control_mode:e})};function _i(e,t,n){return{id:e,serverKey:e,storageKey:e,parse:e=>e===`true`,fallback:t,propagate:n}}var vi=_i(`use_browser_cursors`,!1,(e,t,n)=>n.postToCore({type:`setUseBrowserCursors`,value:e})),yi=_i(`video_fullcolor`,!1,(e,t,n)=>n.postSetting({video_fullcolor:e})),bi=_i(`video_10bit`,!1,(e,t,n)=>n.postSetting({video_10bit:e})),xi=_i(`video_streaming_mode`,!1,(e,t,n)=>n.postSetting({video_streaming_mode:e})),Si={..._i(`use_paint_over_quality`,!0,(e,t,n)=>n.postSetting({use_paint_over_quality:e})),conditional:e=>e.videoStreamingMode===void 0?void 0:e.encoder===`jpeg`||!e.videoStreamingMode},Ci=_i(`use_cpu`,!1,(e,t,n)=>n.postSetting({use_cpu:e})),wi=_i(`cpu_encode_threading`,!0,(e,t,n)=>n.postSetting({cpu_encode_threading:e})),Y=_i(`force_aligned_resolution`,!1,(e,t,n)=>n.postSetting({force_aligned_resolution:e})),Ti={..._i(`raw_pointer_motion`,!0,(e,t,n)=>n.postToCore({type:`setRawPointerMotion`,value:e})),conditional:e=>!e.macDesktop&&void 0},Ei=_i(`mac_cmd_as_ctrl`,!0,(e,t,n)=>n.postToCore({type:`setMacCmdAsCtrl`,value:e})),Di=_i(`mac_ctrl_click_as_right_click`,!1,(e,t,n)=>n.postToCore({type:`setMacCtrlClickAsRightClick`,value:e})),Oi=[hi,gi,vi,yi,bi,xi,Si,Ci,wi,Y,Ti,Ei,Di].reduce((e,t)=>(t.storageKey!==t.serverKey&&(e[t.serverKey]=t.storageKey),e),{});function ki(e){return Oi[e]||e}var Ai=`keyboard-input-assist`;function ji(){let e=ge(Ai,`input`);return e||(e=document.createElement(`input`),e.type=`search`,e.id=Ai,Object.assign(e.style,{position:`absolute`,left:`-9999px`,top:`-9999px`,width:`1px`,height:`1px`,opacity:`0`,border:`0`,padding:`0`,caretColor:`transparent`}),e.setAttribute(`aria-hidden`,`true`),e.setAttribute(`autocomplete`,`off`),e.setAttribute(`autocorrect`,`off`),e.setAttribute(`autocapitalize`,`off`),e.setAttribute(`spellcheck`,`false`),document.body.appendChild(e),e)}function Mi(e){let t=ge(Ai,`input`);if(!t)return!1;let n=typeof navigator<`u`?navigator.virtualKeyboard:void 0,r=!!n&&typeof n.show==`function`;if(t.removeAttribute(`aria-hidden`),t.value=``,r&&n&&t.setAttribute(`virtualkeyboardpolicy`,`manual`),t.focus({preventScroll:!0}),r&&n)try{n.show?.()}catch(e){console.warn(`The on-screen keyboard was not shown:`,e)}return t.addEventListener(`blur`,()=>{if(t.setAttribute(`aria-hidden`,`true`),r&&n&&typeof n.hide==`function`)try{n.hide()}catch{}},{once:!0}),e&&e.addEventListener(`touchstart`,()=>{document.activeElement===t&&t.blur()},{once:!0,passive:!0}),!0}var Ni=[{id:1,name:`h264`,codec:`avc1.42E01F`,extra:{avc:{format:`annexb`}}},{id:2,name:`vp8`,codec:`vp8`,extra:{}},{id:3,name:`vp9`,codec:`vp09.00.31.08`,extra:{}},{id:4,name:`av1`,codec:`av01.0.05M.08`,extra:{}},{id:5,name:`h265`,codec:`hev1.1.6.L93.B0`,extra:{hevc:{format:`annexb`}}}],Pi=4e3,Fi=2,Ii=[`auto`,`h264`,`h265`,`vp8`,`vp9`,`av1`,`mjpeg`],Li=1/6;function Ri(){let e=0,t=0;return{note(n){e++,n&&t++},tooSlow(){if(e<60)return!1;let n=t/e>Li;return e=0,t=0,n},behindRatio(){return e?t/e:0},reset(){e=0,t=0}}}function zi(e){let t=15e3/(e>0?e:30),n=[];return{budgetMs:t,sent(e,t){n.push({timestamp:e,wall:t})},answered(e){for(;n.length&&n[0].timestamp<=e;)n.shift()},lagMs(e){return n.length?e-n[0].wall:0},reset(){n=[]}}}var Bi=e=>({...`rotation`in e&&typeof e.rotation==`number`?{rotation:e.rotation}:{},...`flip`in e&&typeof e.flip==`boolean`?{flip:e.flip}:{}}),Vi=e=>x(e)&&typeof e.close==`function`&&typeof e.timestamp==`number`,Hi=e=>{e&&`close`in e&&typeof e.close==`function`&&e.close()},Ui=2,Wi=typeof VideoFrame<`u`&&typeof VideoFrame.prototype==`object`&&`rotation`in VideoFrame.prototype,Gi=-90,Ki={rotation:0,flip:!1},qi=()=>((window.orientation-Gi)%360+360)%360,Ji=()=>!Wi&&typeof window.orientation==`number`,Yi=`
let reader = null, track = null, inFlight = 0;
self.onmessage = async (e) => {
  const m = e.data;
  if (m.type === 'ack') { if (inFlight > 0) inFlight--; return; }
  if (m.type === 'stop') { try { reader && reader.cancel(); } catch (err) {} try { track && track.stop(); } catch (err) {} reader = null; return; }
  if (m.type !== 'source') return;
  track = m.track;
  try { reader = new MediaStreamTrackProcessor({ track }).readable.getReader(); }
  catch (err) { self.postMessage({ type: 'failed' }); return; }
  self.postMessage({ type: 'ready' });
  for (;;) {
    let r;
    try { r = await reader.read(); } catch (err) { break; }
    if (r.done) break;
    if (inFlight >= ${Ui}) { r.value.close(); continue; }
    inFlight++;
    self.postMessage({ type: 'frame', frame: r.value }, [r.value]);
  }
  self.postMessage({ type: 'end' });
};
`,Xi=`
let CANDIDATES = ${JSON.stringify(Ni)};
const PACE_MIN_SAMPLES = 60;
const PACE_BEHIND_RATIO = ${Li};
const PACE_LAG_INTERVALS = 15;
const PROBE_COLOR_TOLERANCE = 48;
const createLagGauge = ${zi.toString()};
const KEYFRAME_INTERVAL_MS = ${Pi};
const HAS_FRAME_ORIENTATION = ${Wi};
// Frames taken from the camera to measure the candidates with, how long to wait
// for them, and the time one candidate may spend on them. Synthetic content
// cannot stand in: a codec costs what the lens shows, at the size it shows it.
const PROBE_SOURCE_FRAMES = 8;
const PROBE_WAIT_MS = 2500;
const PROBE_BUDGET_MS = 400;
// Share of the asked rate a candidate must clearly reach to start on: a few
// frames either way is noise, and the watchdog judges what the camera then
// does to it on real frames.
const PROBE_RATE_MARGIN = 0.9;
let encoder = null, candIndex = 0, cand = null, configuring = false, active = true;
let wirePort = null;
// Camera frames held while probing; during the measurement itself further
// frames are dropped, so nothing reaches the wire unvetted.
let probing = false, measuring = false, probeFrames = [], probeTimer = null;
let fps = 30, bitrate = 2500000, encodedSize = null, forceKeyframe = true, lastKeyframeMs = 0;
let trackReader = null, trackRef = null;
// The pace window (see createEncodePace) and the staleness gauge that
// catches an encoder holding frames off-queue.
let paceOffered = 0, paceBehind = 0, lag = null;
// The upright transform every chunk is stamped with, and the one the encoder
// latched: they differ where the page derives what the frames do not carry, and
// then no rebuild is owed for a turn the encoder never sees.
let orientation = { rotation: 0, flip: false }, derived = null;

function encoderConfig(c, w, h) {
  return { codec: c.codec, width: w, height: h, bitrate, framerate: fps, latencyMode: 'realtime', ...c.extra };
}

async function makeEncoder(w, h, latched) {
  configuring = true;
  while (candIndex < CANDIDATES.length) {
    cand = CANDIDATES[candIndex];
    let support = null;
    try { support = await VideoEncoder.isConfigSupported(encoderConfig(cand, w, h)); } catch (err) { support = null; }
    if (!active) { configuring = false; return false; }
    if (!support || !support.supported) { candIndex++; continue; }
    try {
      const enc = new VideoEncoder({
        output: (chunk) => {
          if (lag) lag.answered(chunk.timestamp);
          if (!active) return;
          const buf = new ArrayBuffer(chunk.byteLength);
          chunk.copyTo(new Uint8Array(buf));
          const framed = { codecId: cand.id, keyframe: chunk.type === 'key', buffer: buf,
                           rotation: orientation.rotation, flip: orientation.flip };
          if (wirePort) wirePort.postMessage(framed, [buf]);
          else self.postMessage({ type: 'chunk', ...framed }, [buf]);
        },
        error: (err) => { try { encoder && encoder.close(); } catch (x) {} encoder = null; encodedSize = null; lag = null; candIndex++; },
      });
      enc.configure(support.config || encoderConfig(cand, w, h));
      encoder = enc; encodedSize = { w: w, h: h, rotation: latched.rotation, flip: latched.flip };
      lag = createLagGauge(fps);
      forceKeyframe = true; configuring = false;
      self.postMessage({ type: 'ready', codec: cand.name });
      return true;
    } catch (err) { candIndex++; }
  }
  encoder = null; encodedSize = null; configuring = false;
  self.postMessage({ type: 'unsupported' });
  return false;
}

function encodeWith(frame, w, h) {
  if (!encoder || encoder.state !== 'configured' || !active) { frame.close(); return; }
  const now = performance.now();
  // A visible queue and stale output both count as behind.
  const behind = encoder.encodeQueueSize > 1 || (lag !== null && lag.lagMs(now) > lag.budgetMs);
  paceOffered++;
  if (behind) paceBehind++;
  if (paceOffered >= PACE_MIN_SAMPLES) {
    const slow = paceBehind / paceOffered > PACE_BEHIND_RATIO;
    paceOffered = 0; paceBehind = 0;
    // Dropping or delaying this much of the camera is what a codec this
    // engine cannot encode in real time looks like: a core at full tilt and
    // a receiver falling behind. Take the next rung; the page takes the JPEG
    // one when this list runs out.
    if (slow) {
      self.postMessage({ type: 'slow', codec: cand ? cand.name : '' });
      try { if (encoder && encoder.state !== 'closed') encoder.close(); } catch (err) {}
      encoder = null; encodedSize = null; lag = null; candIndex++;
      if (candIndex >= CANDIDATES.length) self.postMessage({ type: 'exhausted' });
      frame.close();
      return;
    }
  }
  // The encoder is behind: drop this input frame (never an encoded output) so no
  // reference chain breaks; a worker rarely reaches this, which is the point.
  if (behind) { frame.close(); return; }
  const keyFrame = forceKeyframe || now - lastKeyframeMs >= KEYFRAME_INTERVAL_MS;
  try {
    encoder.encode(frame, { keyFrame: keyFrame });
    if (lag) lag.sent(frame.timestamp, now);
    if (keyFrame) { lastKeyframeMs = now; forceKeyframe = false; }
  } catch (err) { try { encoder.close(); } catch (x) {} encoder = null; encodedSize = null; lag = null; candIndex++; }
  frame.close();
}

function orientationOf(frame) {
  return HAS_FRAME_ORIENTATION
    ? { rotation: frame.rotation || 0, flip: !!frame.flip }
    : { rotation: 0, flip: false };
}

function handleFrame(frame, label) {
  if (!active) { frame.close(); return; }
  const w = frame.displayWidth || frame.codedWidth;
  const h = frame.displayHeight || frame.codedHeight;
  const latched = orientationOf(frame);
  orientation = label || (HAS_FRAME_ORIENTATION ? latched : (derived || orientation));
  if (probing) {
    if (measuring || probeFrames.length >= PROBE_SOURCE_FRAMES) { frame.close(); return; }
    // The window belongs to the camera once it is delivering. A device chosen
    // from several starts late, and a window spent waiting for it would expire
    // holding too few frames to measure anything.
    if (!probeFrames.length && probeTimer !== null) {
      clearTimeout(probeTimer);
      probeTimer = setTimeout(() => { if (probing) runProbe(w, h); }, PROBE_WAIT_MS);
    }
    probeFrames.push(frame);
    if (probeFrames.length >= PROBE_SOURCE_FRAMES) runProbe(w, h);
    return;
  }
  if (configuring) { frame.close(); return; }
  // A spent ladder was announced once; later frames are not a fresh verdict.
  if (!encoder && candIndex >= CANDIDATES.length) { frame.close(); return; }
  if (!encoder || !encodedSize || encodedSize.w !== w || encodedSize.h !== h ||
      encodedSize.rotation !== latched.rotation || encodedSize.flip !== latched.flip) {
    makeEncoder(w, h, latched).then(() => { if (encoder) encodeWith(frame, w, h); else frame.close(); });
    return;
  }
  encodeWith(frame, w, h);
}

// Frames per second one candidate sustains on the camera's own frames, or 0 if
// it cannot encode them.
async function measure(c, w, h, frames) {
  const out = { rate: 0, colErr: -1 };
  let support = null;
  try { support = await VideoEncoder.isConfigSupported(encoderConfig(c, w, h)); } catch (err) { return out; }
  if (!support || !support.supported) return out;
  let encoded = 0, failed = false;
  const chunks = [];
  const enc = new VideoEncoder({
    output: (chunk) => {
      encoded++;
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      chunks.push({ key: chunk.type === 'key', ts: chunk.timestamp, data });
    },
    error: () => { failed = true; },
  });
  try { enc.configure(support.config || encoderConfig(c, w, h)); } catch (err) { return out; }
  const started = performance.now();
  // The frames stay open: each candidate encodes the same ones, and the probe
  // closes them once the last candidate has had its turn.
  for (let i = 0; i < frames.length && !failed; i++) {
    try { enc.encode(frames[i], { keyFrame: i === 0 }); } catch (err) { failed = true; }
  }
  await Promise.race([
    enc.flush().catch(() => { failed = true; }),
    new Promise((r) => setTimeout(r, PROBE_BUDGET_MS)),
  ]);
  const rate = encoded / ((performance.now() - started) / 1000);
  try { enc.close(); } catch (err) { /* already closed */ }
  if (failed) return out;
  out.rate = rate;
  out.colErr = await colorError(frames[0], chunks, c);
  return out;
}

// Largest per-channel difference between region means of the first probe frame
// and its own decoded output, or -1 when there is nothing to judge with (an
// unjudged candidate passes). Drawn unscaled over a coarse grid: means converge
// however lossily grain encodes while false chroma moves whole regions, and
// drawImage downscaling point-samples on some engines.
async function colorError(frame, chunks, c) {
  if (typeof OffscreenCanvas === 'undefined' || typeof VideoDecoder === 'undefined' || !chunks.length) return -1;
  const cells = 4;
  const regionMeans = (source, w, h) => {
    const canvas = new OffscreenCanvas(w, h);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(source, 0, 0);
    const d = ctx.getImageData(0, 0, w, h).data;
    const sums = new Float64Array(cells * cells * 3);
    const counts = new Float64Array(cells * cells);
    for (let y = 0; y < h; y++) {
      const rowCell = (((y * cells) / h) | 0) * cells;
      for (let x = 0; x < w; x++) {
        const cell = rowCell + (((x * cells) / w) | 0);
        const i = (y * w + x) * 4;
        sums[cell * 3] += d[i];
        sums[cell * 3 + 1] += d[i + 1];
        sums[cell * 3 + 2] += d[i + 2];
        counts[cell]++;
      }
    }
    for (let cell = 0; cell < counts.length; cell++) {
      sums[cell * 3] /= counts[cell];
      sums[cell * 3 + 1] /= counts[cell];
      sums[cell * 3 + 2] /= counts[cell];
    }
    return sums;
  };
  const decoded = [];
  try {
    const w = frame.displayWidth || frame.codedWidth;
    const h = frame.displayHeight || frame.codedHeight;
    const want = regionMeans(frame, w, h);
    let failed = false;
    const dec = new VideoDecoder({ output: (f) => decoded.push(f), error: () => { failed = true; } });
    dec.configure({ codec: c.codec });
    for (let i = 0; i < chunks.length; i++) {
      dec.decode(new EncodedVideoChunk({ type: chunks[i].key ? 'key' : 'delta', timestamp: chunks[i].ts, data: chunks[i].data }));
    }
    await dec.flush();
    let err = -1;
    if (decoded.length && !failed) {
      const got = regionMeans(decoded[decoded.length - 1], w, h);
      err = 0;
      for (let i = 0; i < want.length; i++) err = Math.max(err, Math.abs(want[i] - got[i]));
    }
    try { dec.close(); } catch (e2) { /* already closed */ }
    for (let i = 0; i < decoded.length; i++) { try { decoded[i].close(); } catch (e2) {} }
    return err;
  } catch (err) {
    for (let i = 0; i < decoded.length; i++) { try { decoded[i].close(); } catch (e2) {} }
    return -1;
  }
}

self.onmessage = async (e) => {
  const m = e.data;
  if (m.type === 'frame') { handleFrame(m.frame, { rotation: m.rotation, flip: m.flip }); return; }
  // The page derives what a track this worker reads cannot tell it: no window here.
  if (m.type === 'orientation') { derived = { rotation: m.rotation, flip: m.flip }; return; }
  if (m.type === 'track') {
    // Combined read+encode: read the transferred camera track in this worker, so
    // frames never reach the page thread. Needs a worker MediaStreamTrackProcessor.
    if (typeof MediaStreamTrackProcessor === 'undefined') { self.postMessage({ type: 'track_unsupported' }); return; }
    try { trackReader = new MediaStreamTrackProcessor({ track: m.track }).readable.getReader(); }
    catch (err) { self.postMessage({ type: 'track_unsupported' }); return; }
    trackRef = m.track;
    self.postMessage({ type: 'track_reading' });
    (async () => {
      for (;;) {
        let r;
        try { r = await trackReader.read(); } catch (err) { break; }
        if (r.done || !active) { if (r.value) r.value.close(); break; }
        handleFrame(r.value);
      }
    })();
    return;
  }
  if (m.type === 'keyframe') { forceKeyframe = true; return; }
  if (m.type === 'wirePort') {
    // Encoded frames then go straight to the transport; the receiver answers
    // {needKeyframe:true} when a send gap broke the delta chain.
    wirePort = m.port;
    wirePort.onmessage = (ev) => { if (ev.data && ev.data.needKeyframe) forceKeyframe = true; };
    return;
  }
  if (m.type === 'config') { if (m.fps) fps = m.fps; if (m.bitrate) bitrate = m.bitrate; return; }
  if (m.type === 'stop') {
    active = false;
    try { trackReader && trackReader.cancel(); } catch (x) {}
    try { trackRef && trackRef.stop(); } catch (x) {}
    trackReader = null; trackRef = null;
    try { encoder && encoder.close(); } catch (x) {} encoder = null;
    return;
  }
  if (m.type === 'probe') {
    fps = m.fps || 30; bitrate = m.bitrate || 2500000;
    if (Array.isArray(m.candidates) && m.candidates.length) CANDIDATES = m.candidates;
    if (typeof VideoEncoder === 'undefined') { self.postMessage({ type: 'unsupported' }); return; }
    probing = true; probeFrames = [];
    // A camera that never delivers must not hold the uplink: rank on whatever
    // arrived, and if nothing did, open on the first candidate and leave the
    // watchdog to answer for it.
    probeTimer = setTimeout(() => {
      if (probing) runProbe(m.width || 1280, m.height || 720);
    }, PROBE_WAIT_MS);
  }
};

// Ranks the candidates on the held camera frames and commits to one, or hands
// the page the JPEG rung when none of them keeps up with what the lens is
// showing at the size it is showing it.
async function runProbe(w, h) {
  if (!probing || measuring) return;
  measuring = true;
  if (probeTimer !== null) { clearTimeout(probeTimer); probeTimer = null; }
  const frames = probeFrames;
  probeFrames = [];
  // A partial set is no measurement: a few frames carry the keyframe and the
  // flush and read low enough to reject a codec that keeps up, so open on
  // the first candidate and let the watchdog answer for it.
  if (frames.length < PROBE_SOURCE_FRAMES) {
    probing = false; measuring = false;
    for (let i = 0; i < frames.length; i++) { try { frames[i].close(); } catch (err) {} }
    if (!active) return;
    self.postMessage({ type: 'probed', codec: CANDIDATES[0].name });
    return;
  }
  let best = -1, bestRate = 0, wrongColor = false;
  for (let i = 0; i < CANDIDATES.length; i++) {
    const m = await measure(CANDIDATES[i], w, h, frames);
    // Wrong colors are out however fast; the JPEG rung draws through the
    // reference's own path.
    if (m.colErr > PROBE_COLOR_TOLERANCE) {
      wrongColor = true;
      self.postMessage({ type: 'wrongcolor', codec: CANDIDATES[i].name, colErr: Math.round(m.colErr) });
      continue;
    }
    if (m.rate > bestRate) { best = i; bestRate = m.rate; }
    if (m.rate >= fps) break;
  }
  probing = false; measuring = false;
  for (let i = 0; i < frames.length; i++) { try { frames[i].close(); } catch (err) {} }
  if (!active) return;
  if (best < 0) {
    candIndex = CANDIDATES.length;
    self.postMessage({ type: wrongColor ? 'exhausted' : 'unsupported' });
    return;
  }
  // Nothing near the asked rate: starting anyway spends a core to send a
  // fraction of the camera, which the JPEG rung exists to avoid. Merely-near
  // is taken; the watchdog answers for it.
  if (bestRate < fps * PROBE_RATE_MARGIN) {
    candIndex = CANDIDATES.length;
    self.postMessage({ type: 'exhausted', codec: CANDIDATES[best].name, rate: bestRate.toFixed(1) });
    return;
  }
  candIndex = best;
  self.postMessage({ type: 'probed', codec: CANDIDATES[best].name, rate: Math.round(bestRate) });
}
`,Zi=class{constructor(e){E(this,`_sendFrame`,void 0),E(this,`_onStateChange`,void 0),E(this,`_onError`,void 0),E(this,`_canSend`,void 0),E(this,`width`,void 0),E(this,`height`,void 0),E(this,`fps`,void 0),E(this,`bitrate`,void 0),E(this,`quality`,void 0),E(this,`encoderPreference`,void 0),E(this,`_encoderCandidates`,void 0),E(this,`_stream`,void 0),E(this,`_track`,void 0),E(this,`_source`,void 0),E(this,`_establishing`,void 0),E(this,`_encoder`,void 0),E(this,`_encoderCodec`,void 0),E(this,`_candidateIndex`,void 0),E(this,`_encodedSize`,void 0),E(this,`_forceKeyframe`,void 0),E(this,`_chainBroken`,void 0),E(this,`_lastKeyframeMs`,void 0),E(this,`_lastFrameMs`,void 0),E(this,`_frameCredit`,void 0),E(this,`_canvas`,void 0),E(this,`_ctx`,void 0),E(this,`_jpegBusy`,void 0),E(this,`_pace`,void 0),E(this,`_configuring`,void 0),E(this,`_deriveOrientation`,void 0),E(this,`_orientation`,void 0),E(this,`_orientationWatch`,void 0),E(this,`_active`,void 0),E(this,`_generation`,void 0),E(this,`_encodeWorker`,void 0),E(this,`_wireProvider`,void 0),E(this,`_workerTrackUnsupported`,void 0),E(this,`_settleEncodeWorker`,void 0),E(this,`_workerIsSource`,void 0),E(this,`_encoderCodecName`,void 0),E(this,`_loggedPaths`,void 0),this._sendFrame=e.sendFrame,this._onStateChange=e.onStateChange||(()=>{}),this._onError=e.onError||(()=>{}),this._canSend=e.canSend||(()=>!0),this.width=e.width||1280,this.height=e.height||720,this.fps=e.fps||30,this.bitrate=e.bitrate||25e5,this.quality=e.quality||.8,this.encoderPreference=Ii.indexOf(e.encoderPreference??``)>=0?e.encoderPreference:`auto`,this._encoderCandidates=Ni.some(e=>e.name===this.encoderPreference)?Ni.filter(e=>e.name===this.encoderPreference):Ni,this._stream=null,this._track=null,this._source=null,this._establishing=!1,this._encoder=null,this._encoderCodec=null,this._candidateIndex=0,this._encodedSize=null,this._forceKeyframe=!0,this._chainBroken=!1,this._lastKeyframeMs=0,this._lastFrameMs=0,this._frameCredit=0,this._canvas=null,this._ctx=null,this._jpegBusy=!1,this._pace=Ri(),this._configuring=!1,this._deriveOrientation=!1,this._orientation=Ki,this._orientationWatch=null,this._active=!1,this._generation=0,this._encodeWorker=null,this._wireProvider=null,this._workerTrackUnsupported=!1,this._settleEncodeWorker=null,this._workerIsSource=!1,this._encoderCodecName=null}get active(){return this._active}get codec(){return this._encoderCodecName?this._encoderCodecName:this._encoderCodec?this._encoderCodec.name:this._active?`mjpeg`:null}_logPath(e){this._loggedPaths||=new Set,this._loggedPaths.has(e)||(this._loggedPaths.add(e),console.info(`[Webcam] ${e}`))}async start(e){if(this._active)return;if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){let e=Error(`getUserMedia unavailable`);e.name=`NotSupportedError`,this._onError(e);return}let t={width:{ideal:this.width},height:{ideal:this.height},frameRate:{ideal:this.fps}};e&&(t.deviceId={exact:e});let n=++this._generation,r;try{r=await navigator.mediaDevices.getUserMedia({video:t,audio:!1})}catch(e){this._generation===n&&this._onError(fe(e));return}if(this._generation!==n){r.getTracks().forEach(e=>e.stop());return}let i=r.getVideoTracks()[0];if(!i){r.getTracks().forEach(e=>e.stop()),this._onError(Error(`no video track`));return}this._stream=r,this._track=i,this._active=!0,this._forceKeyframe=!0,this._chainBroken=!1,this._lastFrameMs=0,this._frameCredit=0;let a=++this._generation;i.addEventListener(`ended`,()=>{this._generation===a&&this.stop()}),this._onStateChange(!0),this._source=await this._openCapture(i,a),this._generation===a?this._source||(this._onError(Error(`no frame source for the camera track`)),this.stop()):this._source&&this._source.close()}requestKeyframe(){if(this._forceKeyframe=!0,this._encodeWorker)try{this._encodeWorker.postMessage({type:`keyframe`})}catch{}}stop(){if(this._generation++,this._active||this._stream){if(this._active=!1,this._stopEncodeWorker(),this._source&&=(this._source.close(),null),this._encoder){try{this._encoder.close()}catch{}this._encoder=null,this._encoderCodec=null}this._configuring=!1,this._deriveOrientation=!1,this._orientation=Ki,this._unwatchOrientation(),this._stream&&(this._stream.getTracks().forEach(e=>{try{e.stop()}catch{}}),this._stream=null,this._track=null),this._canvas=null,this._ctx=null,this._encodedSize=null,this._candidateIndex=0,this._encoderCodecName=null,this._chainBroken=!1,this._lastFrameMs=0,this._frameCredit=0,this._onStateChange(!1)}}async _openCapture(e,t){this._establishing=!0,this.encoderPreference===`mjpeg`&&(this._candidateIndex=this._encoderCandidates.length,this._encoderCodecName=`mjpeg`,this._logPath(`encode: JPEG (webcam_encoder is mjpeg)`));let n=this._openEncodeWorker(t);try{let r=null,i=!1;return this._encodeWorker&&(r=await this._tryCombinedWorker(e,t),i=!!r,this._generation!==t)||(r||=await this._openSource(e,t),this._generation!==t)||(await n,this._generation!==t)||i&&!this._encodeWorker&&(r=await this._openSource(e,t),this._generation!==t)?(r&&r.close(),null):r}finally{this._establishing=!1}}_tryCombinedWorker(e,t){let n=this._encodeWorker;if(!n)return Promise.resolve(null);let r;try{r=e.clone()}catch{return Promise.resolve(null)}return new Promise(e=>{let i=!1,a=t=>{i||(i=!0,n.removeEventListener(`message`,o),clearTimeout(s),e(t))},o=e=>{let i=e.data;if(i.type===`track_reading`)this._generation===t&&(this._workerIsSource=!0,this._deriveOrientation=Ji(),this._watchOrientation(),this._logPath(`capture+encode: camera read and encoded in a worker`)),a({close:()=>{this._encodeWorker===n&&this._stopEncodeWorker()}});else if(i.type===`track_unsupported`){this._workerTrackUnsupported=!0;try{r.stop()}catch{}a(null)}},s=setTimeout(()=>{try{r.stop()}catch{}a(null)},2e3);n.addEventListener(`message`,o);try{n.postMessage({type:`track`,track:r},[r])}catch{try{r.stop()}catch{}a(null)}})}setWireProvider(e){this._wireProvider=e}_openEncodeWorker(e){if(typeof VideoEncoder>`u`||typeof Worker>`u`||this._candidateIndex>=this._encoderCandidates.length)return Promise.resolve();let t;try{let e=URL.createObjectURL(new Blob([Xi],{type:`text/javascript`}));t=new Worker(e),URL.revokeObjectURL(e)}catch{return Promise.resolve()}return new Promise(n=>{let r=!1,i=()=>{r||(r=!0,this._settleEncodeWorker===a&&(this._settleEncodeWorker=null),n())},a=()=>{clearTimeout(s),i()},o=n=>{console.warn(`[Webcam] encode-worker unavailable, encoding on the page:`,n);let r=this._workerIsSource;this._encodeWorker===t&&(this._encodeWorker=null),this._workerIsSource=!1;try{t.terminate()}catch{}i(),r&&!this._establishing&&this._active&&this._generation===e&&(this._source=null,this._openSource(this._track,e).then(t=>{this._generation===e?(this._source=t,t||this._onError(Error(`no frame source for the camera track`))):t&&t.close()}))},s=setTimeout(()=>o(`probe timeout`),8e3);t.onmessage=n=>{let r=n.data;if(r.type===`probed`){if(clearTimeout(s),this._encodeWorker=t,this._wireProvider)try{let e=this._wireProvider();e&&t.postMessage({type:`wirePort`,port:e},[e])}catch{}this._encoderCodecName=r.codec,this._logPath(r.rate===void 0?`encode: ${r.codec} in a worker, unmeasured (no camera frames to rank on)`:`encode: ${r.codec} in a worker, ${r.rate} fps measured against ${this.fps} asked for`),i()}else r.type===`ready`?this._encoderCodecName=r.codec:r.type===`chunk`?this._active&&this._generation===e&&this._deliverEncoded(r.codecId,r.keyframe,new Uint8Array(r.buffer),r.rotation,r.flip):r.type===`slow`?this._logPath(`encode: ${r.codec} could not keep up with the camera; taking the next rung`):r.type===`wrongcolor`?this._logPath(`encode: ${r.codec} decodes to the wrong colors on this engine (mean channel error ${r.colErr}); skipping it`):r.type===`exhausted`?(clearTimeout(s),this._logPath(r.rate===void 0?`encode: no codec kept up with the camera; encoding JPEG instead`:`encode: no codec kept up with the camera (${r.codec} reached ${r.rate} fps against ${this.fps} asked for); encoding JPEG instead`),this._stopEncodeWorker(),this._candidateIndex=this._encoderCandidates.length,this._encoderCodecName=`mjpeg`,i()):(r.type===`unsupported`||r.type===`error`)&&(clearTimeout(s),o(r.type))},t.onerror=e=>{clearTimeout(s),o(`worker.onerror: `+(e&&e.message))},this._encodeWorker=t,this._settleEncodeWorker=a;try{t.postMessage({type:`probe`,width:this.width,height:this.height,fps:this.fps,bitrate:this.bitrate,candidates:this._encoderCandidates})}catch(e){clearTimeout(s),o(`probe postMessage threw: `+e)}})}_watchOrientation(){if(!this._deriveOrientation||this._orientationWatch)return;let e=()=>this._pushOrientation();this._orientationWatch=e,window.addEventListener(`orientationchange`,e),screen.orientation&&screen.orientation.addEventListener&&screen.orientation.addEventListener(`change`,e),e()}_unwatchOrientation(){let e=this._orientationWatch;this._orientationWatch=null,e&&(window.removeEventListener(`orientationchange`,e),screen.orientation&&screen.orientation.removeEventListener&&screen.orientation.removeEventListener(`change`,e))}_pushOrientation(){if(this._encodeWorker){this._orientation={rotation:qi(),flip:!1};try{this._encodeWorker.postMessage({type:`orientation`,...this._orientation})}catch{}}}_stopEncodeWorker(){let e=this._encodeWorker,t=this._settleEncodeWorker;if(this._encodeWorker=null,this._settleEncodeWorker=null,this._workerIsSource=!1,e){e.onmessage=null;try{e.postMessage({type:`stop`})}catch{}setTimeout(()=>{try{e.terminate()}catch{}},100)}t&&t()}async _openSource(e,t){if(!this._workerTrackUnsupported){let n=await this._workerSource(e,t);if(n)return this._deriveOrientation=Ji(),this._logPath(`capture: MediaStreamTrackProcessor in a worker`),n;if(this._generation!==t)return null}if(typeof MediaStreamTrackProcessor<`u`)try{let n=new MediaStreamTrackProcessor({track:e});return this._logPath(`capture: MediaStreamTrackProcessor on the page`),this._readerSource(n.readable.getReader(),t)}catch{}return typeof VideoFrame>`u`?this._pinJpegRung(`no VideoFrame constructor`):this.encoderPreference===`auto`||this.encoderPreference===`mjpeg`?this._pinJpegRung(`webcam_encoder is ${this.encoderPreference}`):this._logPath(`capture: <video> element sampled with requestVideoFrameCallback`),this._videoSource(e,t)}_pinJpegRung(e){this._stopEncodeWorker(),this._candidateIndex=this._encoderCandidates.length,this._encoderCodecName=`mjpeg`,this._logPath(`capture: <video> element sampled with requestVideoFrameCallback (JPEG: ${e})`)}_readerSource(e,t){return(async()=>{for(;;){let n;try{n=await e.read()}catch{break}let r=Vi(n.value)?n.value:null;if(n.done||this._generation!==t){r&&r.close();break}r&&this._handleFrame(r)}})(),{close:()=>{try{e.cancel()}catch{}}}}_workerSource(e,t){return new Promise(n=>{let r;try{r=e.clone()}catch{n(null);return}let i;try{let e=URL.createObjectURL(new Blob([Yi],{type:`text/javascript`}));i=new Worker(e),URL.revokeObjectURL(e)}catch{try{r.stop()}catch{}n(null);return}let a=!1,o=e=>{a||(a=!0,n(e))},s=setTimeout(()=>{i.terminate();try{r.stop()}catch{}o(null)},3e3),c={close:()=>{try{i.postMessage({type:`stop`})}catch{}setTimeout(()=>i.terminate(),100)}};i.onerror=()=>{clearTimeout(s),i.terminate();try{r.stop()}catch{}o(null)},i.onmessage=e=>{let n=e.data;if(n){if(n.type===`ready`)clearTimeout(s),o(c);else if(n.type===`failed`){clearTimeout(s),i.terminate();try{r.stop()}catch{}o(null)}else if(n.type===`frame`){if(i.postMessage({type:`ack`}),this._generation!==t){n.frame.close();return}this._handleFrame(n.frame)}else n.type===`end`&&i.terminate()}};try{i.postMessage({type:`source`,track:r},[r])}catch{clearTimeout(s),i.terminate();try{r.stop()}catch{}o(null)}})}_videoSource(e,t){let n=document.createElement(`video`);n.muted=!0,n.playsInline=!0,n.autoplay=!0,n.style.cssText=`position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none;`,document.body.appendChild(n),n.srcObject=new MediaStream([e]);let r=null,i=null,a=null,o=null,s=0,c=()=>{let e=Math.round(performance.now()*1e3);try{return new VideoFrame(n,{timestamp:e})}catch{}try{return a||(a=document.createElement(`canvas`),o=a.getContext(`2d`,{alpha:!1,desynchronized:!0})),(a.width!==n.videoWidth||a.height!==n.videoHeight)&&(a.width=n.videoWidth,a.height=n.videoHeight),o.drawImage(n,0,0),new VideoFrame(a,{timestamp:e})}catch{return null}},l=()=>{if(this._generation===t){if(n.readyState>=2&&n.videoWidth>0){if(typeof VideoFrame<`u`&&this._candidateIndex<this._encoderCandidates.length){let e=c();e?(s=0,this._handleFrame(e)):++s>this.fps&&this._pinJpegRung(`VideoFrames cannot be built from the element`)}else this._handleFrame(n)}n.requestVideoFrameCallback&&(r=n.requestVideoFrameCallback(l))}},u=n.play();return u&&u.catch&&u.catch(()=>{}),n.requestVideoFrameCallback?r=n.requestVideoFrameCallback(l):i=setInterval(l,1e3/this.fps),{close:()=>{if(r!==null&&n.cancelVideoFrameCallback)try{n.cancelVideoFrameCallback(r)}catch{}i!==null&&clearInterval(i);try{n.srcObject=null}catch{}n.remove()}}}_handleFrame(e){if(!this._active||!this._canSend()){Hi(e);return}let t=performance.now();if(!this._admit(t)){Hi(e);return}if(this._encodeWorker)try{let t=this._frameOrientation(e);this._encodeWorker.postMessage({type:`frame`,frame:e,...t},[e]);return}catch{this._stopEncodeWorker(),Hi(e);return}if(typeof VideoEncoder>`u`||this._candidateIndex>=this._encoderCandidates.length||`videoWidth`in e){this._encodeJpeg(e);return}let n=e,r=Bi(n),i=n.displayWidth||n.codedWidth,a=n.displayHeight||n.codedHeight,o={rotation:r.rotation||0,flip:!!r.flip};this._orientation=this._frameOrientation(e);let s=this._encodedSize;if(!this._encoder||!s||s.w!==i||s.h!==a||s.rotation!==o.rotation||s.flip!==o.flip){if(this._configuring){n.close();return}this._configuring=!0,this._configureEncoder(i,a,o.rotation,o.flip).then(()=>this._encodeWith(n,i,a,t)).finally(()=>{this._configuring=!1})}else this._encodeWith(n,i,a,t)}_admit(e){let t=1e3/this.fps,n=this._lastFrameMs?e-this._lastFrameMs:t;return this._lastFrameMs=e,this._frameCredit=Math.min(this._frameCredit+n,t*Fi),this._frameCredit<t?!1:(this._frameCredit-=t,!0)}_frameOrientation(e){if(this._deriveOrientation)return{rotation:qi(),flip:!1};let t=`videoWidth`in e?{}:Bi(e);return{rotation:t.rotation||0,flip:!!t.flip}}_encodeWith(e,t,n,r){let i=this._encoder;if(!i||i.state!==`configured`||!this._active){e.close();return}let a=i.encodeQueueSize>1;if(this._pace.note(a),this._pace.tooSlow()){this._onEncoderTooSlow(),e.close();return}if(a){e.close();return}let o=this._forceKeyframe||r-this._lastKeyframeMs>=Pi;try{i.encode(e,{keyFrame:o}),o&&(this._lastKeyframeMs=r,this._forceKeyframe=!1)}catch(e){this._onEncoderFailure(fe(e))}e.close()}async _configureEncoder(e,t,n=0,r=!1){let i=this._generation;if(this._encoder){try{this._encoder.close()}catch{}this._encoder=null,this._encoderCodec=null}for(;this._candidateIndex<this._encoderCandidates.length;){let a=this._encoderCandidates[this._candidateIndex],o={codec:a.codec,width:e,height:t,bitrate:this.bitrate,framerate:this.fps,latencyMode:`realtime`,...a.extra},s;try{s=await VideoEncoder.isConfigSupported(o)}catch{s=null}if(this._generation!==i)return;if(!s||!s.supported)this._candidateIndex++;else try{let c=new VideoEncoder({output:e=>this._onChunk(a,e,i),error:e=>this._onEncoderFailure(e)});c.configure(s.config||o),this._encoder=c,this._encoderCodec=a,this._encodedSize={w:e,h:t,rotation:n,flip:r},this._forceKeyframe=!0,this._logPath(`encoder: ${a.name} (${a.codec}) at ${e}x${t}`);return}catch{this._candidateIndex++}}this._encodedSize=null}_deliverEncoded(e,t,n,r,i){this._canSend()?this._chainBroken&&!t?this.requestKeyframe():(this._sendFrame(e,t,n,r,i),t&&(this._chainBroken=!1)):this._chainBroken=!0}_onChunk(e,t,n){if(this._generation!==n||!this._active)return;let r=new Uint8Array(t.byteLength);t.copyTo(r),this._deliverEncoded(e.id,t.type===`key`,r,this._orientation.rotation,this._orientation.flip)}_onEncoderTooSlow(){let e=this._encoderCodec?this._encoderCodec.name:`the encoder`;if(this._encoder){try{this._encoder.close()}catch{}this._encoder=null,this._encoderCodec=null}this._candidateIndex++,this._encodedSize=null,this._pace.reset(),this._logPath(this._candidateIndex>=this._encoderCandidates.length?`encode: ${e} could not keep up with the camera; encoding JPEG instead`:`encode: ${e} could not keep up with the camera; taking the next rung`)}_onEncoderFailure(e){if(console.warn(`Webcam encoder failed, trying the next codec:`,e),this._encoder){try{this._encoder.close()}catch{}this._encoder=null,this._encoderCodec=null}this._candidateIndex++,this._encodedSize=null}_encodeJpeg(e){if(this._jpegBusy){Hi(e);return}let t=this._deriveOrientation?qi():0,n=t%180==90,r=`videoWidth`in e?e.videoWidth:e.displayWidth||e.codedWidth,i=`videoHeight`in e?e.videoHeight:e.displayHeight||e.codedHeight,a=n?i:r,o=n?r:i;this._canvas?(this._canvas.width!==a||this._canvas.height!==o)&&(this._canvas.width=a,this._canvas.height=o):(typeof OffscreenCanvas<`u`?(this._logPath(`encoder: JPEG through OffscreenCanvas`),this._canvas=new OffscreenCanvas(a,o)):(this._logPath(`encoder: JPEG through a page canvas`),this._canvas=document.createElement(`canvas`),this._canvas.width=a,this._canvas.height=o),this._ctx=this._canvas.getContext(`2d`,{alpha:!1,desynchronized:!0}));try{t?(this._ctx.save(),this._ctx.translate(a/2,o/2),this._ctx.rotate(t*Math.PI/180),this._ctx.drawImage(e,-r/2,-i/2,r,i),this._ctx.restore()):this._ctx.drawImage(e,0,0,a,o)}catch{Hi(e);return}Hi(e),this._jpegBusy=!0;let s=this._generation,c=this._canvas;c?(`convertToBlob`in c?c.convertToBlob({type:`image/jpeg`,quality:this.quality}):new Promise((e,t)=>c.toBlob(n=>n?e(n):t(Error(`the canvas gave no JPEG`)),`image/jpeg`,this.quality))).then(e=>e.arrayBuffer()).then(e=>{this._active&&this._generation===s&&this._sendFrame(0,!0,new Uint8Array(e))}).catch(e=>this._onError(e)).finally(()=>{this._jpegBusy=!1}):this._jpegBusy=!1}},Qi=new Set;function $i(e){let t=`blob:${window.location.origin}/`;if(typeof e!=`string`||!Qi.has(e)||!e.startsWith(t)){console.warn(`Print request ignored: not a document this page fetched.`);return}let n=`${t}${encodeURIComponent(e.slice(t.length))}`;if(qe){let e=document.createElement(`a`);e.href=n,e.target=`_blank`,e.rel=`noopener`,e.click();return}let r=document.createElement(`iframe`);r.style.cssText=`position:fixed;right:0;bottom:0;width:0;height:0;border:0`,r.addEventListener(`load`,()=>{let e=r.contentWindow;if(e){e.addEventListener(`afterprint`,()=>r.remove(),{once:!0});try{e.focus(),e.print()}catch{r.remove();let e=document.createElement(`a`);e.href=n,e.target=`_blank`,e.rel=`noopener`,e.click()}}}),r.src=n,document.body.appendChild(r)}function ea({automatic:e}){let t=!!e;return{async announce(e,n){let r=new URL(`api/print/`+encodeURIComponent(e),window.location.href).href,i;try{let e=await fetch(r,{headers:gr(),credentials:`same-origin`});if(!e.ok)throw Error(`HTTP ${e.status}`);i=await e.blob()}catch(t){console.warn(`Printed document ${e} (${n} bytes) was not fetched: ${de(t)}`);return}let a=URL.createObjectURL(new Blob([i],{type:`application/pdf`}));Qi.add(a),window.postMessage({type:`printDocument`,name:e,size:i.size,url:a},window.location.origin),t&&!qe&&$i(a)},setAutomatic(e){t=!!e}}}var ta=`appsEvent`,na={installed:null,jobs:[]};function ra(e){let t=e.indexOf(`,`);if(t<0)return;let n;try{n=JSON.parse(e.slice(t+1))}catch(e){console.error(`Malformed apps action from the server:`,e);return}let r=e.slice(5,t);window.postMessage({type:ta,kind:r,payload:n},window.location.origin)}var ia=e=>Array.isArray(e)?e.filter(e=>typeof e==`string`):[],aa=e=>e.length>200?e.slice(e.length-200):e;function X(e){return typeof e.id!=`number`||typeof e.app!=`string`?null:{id:e.id,app:e.app,op:e.op??`install`,state:e.state??`queued`,phase:e.phase??null,progress:typeof e.progress==`number`?e.progress:null,code:typeof e.code==`number`?e.code:null,lines:aa(ia(e.lines)),current:typeof e.current==`string`?e.current:``}}function oa(e,t,n){if(!n||typeof n!=`object`)return e;if(t===`state`){let t=n;return{installed:Array.isArray(t.installed)?ia(t.installed):e.installed,jobs:(Array.isArray(t.jobs)?t.jobs:[]).map(e=>X(oe(e))).filter(e=>e!==null)}}if(t!==`job`)return e;let r=n,i=e.jobs.findIndex(e=>e.id===r.id);if(i<0||r.reset){let t=X(r);if(!t)return e;let n=i<0?[...e.jobs,t]:e.jobs.map((e,n)=>n===i?t:e);return{...e,jobs:n}}let a=e.jobs[i],o={...a,state:r.state??a.state,phase:r.phase===void 0?a.phase:r.phase,progress:r.progress===void 0?a.progress:r.progress,code:r.code===void 0?a.code:r.code,lines:r.append===void 0?a.lines:aa([...a.lines,...ia(r.append)]),current:typeof r.current==`string`?r.current:a.current};return{...e,jobs:e.jobs.map((e,t)=>t===i?o:e)}}var sa=na,ca=new Set;typeof window<`u`&&window.addEventListener(`message`,e=>{if(e.source!==window||e.origin!==window.location.origin)return;let t=oe(e.data);if(t.type!==`appsEvent`||typeof t.kind!=`string`)return;let n=oa(sa,t.kind,t.payload);if(n!==sa){sa=n;for(let e of ca)e()}});var la=`selkies-stream-stats`,ua=3e3;function da(e){return e===void 0?`unknown`:e===null||e===`NV12`?`hardware`:/^I4/.test(e)?`software`:`unknown`}var fa=e=>`${e===null?`Opaque`:e} frames`;function Z(e,t,n,r=`hardware_available`){return{decoder:e,decoder_evidence:t,hardware_expected:n,decoder_reason:e===`software`&&n?r:``}}function pa(e,t){return e===!0?Z(`hardware`,`A hardware decoder is available`,!0):e===!1?Z(`software`,`No hardware decoder for this stream`,!1):Z(`unknown`,t,!1)}var ma=class{constructor(){E(this,`key`,``),E(this,`efficient`,null)}ask(e,t){t!==this.key&&(this.key=t,this.efficient=null,navigator.mediaCapabilities&&navigator.mediaCapabilities.decodingInfo&&navigator.mediaCapabilities.decodingInfo(e).then(e=>{this.key===t&&(this.efficient=e.supported?!!e.powerEfficient:null)}).catch(()=>{}))}};function ha({forcedSoftware:e,hardwareSupported:t,format:n,capable:r}){if(e)return Z(`software`,``,!0,`software_preferred`);if(t===!1)return Z(`software`,`No hardware decoder for this stream`,!1);let i=da(n);return i===`unknown`?pa(r,n===void 0?``:fa(n)):Z(i,fa(n),r===!0)}function ga({implementation:e,powerEfficient:t,trackFormat:n,elementFormat:r,capable:i}){let a=e&&e!==`unknown`?e:``,o=i===!0;if(typeof t==`boolean`)return Z(t?`hardware`:`software`,a,o);if(a)return Z(/libvpx|ffmpeg|dav1d|openh264|libaom/i.test(a)?`software`:`hardware`,a,o);let s=da(n);return s===`unknown`?da(r)===`software`?Z(`software`,fa(r),o):pa(i,``):Z(s,fa(n),o)}var _a=class{constructor({transport:e,send:t,isViewer:n,onOpenChange:r}){E(this,`_send`,void 0),E(this,`_isViewer`,void 0),E(this,`_onOpenChange`,void 0),E(this,`_open`,!1),E(this,`_subscribed`,!1),E(this,`_server`,{}),E(this,`_serverAt`,-1/0),E(this,`_bytes`,0),E(this,`_bytesAt`,performance.now()),E(this,`_received`,0),E(this,`_announcing`,!1),E(this,`_client`,void 0),this._send=t,this._isViewer=n,this._onOpenChange=r||(()=>{}),this._client={transport:e,decoder:`unknown`,decoder_evidence:``,hardware_expected:!1,decoder_reason:``,codec:``,resolution:``,path:``,sink:``,decode_path:``,connection:`ok`},window.stream_info=null,window.stream_client=this._client,window.stream_stats={open:!1,latest:null,history:[]}}get open(){return this._open}_changed(){this._announcing||typeof window.dispatchEvent!=`function`||(this._announcing=!0,queueMicrotask(()=>{this._announcing=!1,window.dispatchEvent(new Event(la))}))}setOpen(e){e=!!e,e!==this._open&&(this._open=e,this._bytes=0,this._bytesAt=performance.now(),this._received=0,window.stream_stats={open:e,latest:null,history:[]},this.subscribe(),this._onOpenChange(e),this._changed())}subscribe(){let e=this._open&&!this._isViewer();if(e||this._subscribed){this._subscribed=e;try{this._send(`_stats,${+!!e}`)}catch{this._subscribed=!1}}}disconnected(){this._subscribed=!1,this.setConnection(!1)}setConnection(e){this.setClient({connection:e?`poor`:`ok`})}setInfo(e){window.stream_info=e||null,this._changed()}setClient(e){let t=this._client,n={...t},r={...e};Object.keys(r).every(e=>n[e]===r[e])||(Object.assign(t,e),this._changed())}serverSample(e){this._server=e||{},this._serverAt=performance.now();let t=window.stream_stats.latest;this._open&&t&&!t.server&&(Object.assign(t,this._server,{server:!0}),this._changed())}noteBytes(e){this._bytes+=e,this._received+=e}clientSample(e){if(!this._open)return;let t=performance.now(),n=(t-this._bytesAt)/1e3,r=t-this._serverAt<=ua,i=Object.assign({t:Date.now(),server:r},r?this._server:{},e);i.mbps===void 0&&n>0&&(i.mbps=Math.round(this._bytes*8/1e6/n*100)/100),i.received_mb=Math.round(this._received/1e4)/100,this._bytes=0,this._bytesAt=t;let a=window.stream_stats;a.latest=i,a.history.push(i),a.history.length>600&&a.history.shift(),this._changed()}};function va(e){let t=()=>performance.timeOrigin+performance.now(),n=0,r=0,i=0,a=0,o=0,s=0,c=NaN,l=!1,u=(e,t)=>{n+=e,t>=0&&(r+=t,i++)},d=()=>{l=!1,s&&=(u(1,t()-c),a+=s-1,0)};return{drawn(t){s++,c=t,e?l||(l=!0,e(d)):d()},land:d,presented:u,superseded(e){a+=e},refused(){o++},take(){let e={presented:n,delaySum:r,delays:i,superseded:a,refused:o};return n=0,r=0,i=0,a=0,o=0,e},reset(){n=0,r=0,i=0,a=0,o=0,s=0}}}function ya(e,t,n){let r=()=>typeof e.getVideoPlaybackQuality==`function`?e.getVideoPlaybackQuality():{totalVideoFrames:0,droppedVideoFrames:0},i=typeof e.requestVideoFrameCallback==`function`,a=r(),o=a.totalVideoFrames,s=a.droppedVideoFrames,c=0,l=0,u=-1,d=0,f=0,p=!1,m=!1,h=()=>{l=0,c=e.requestVideoFrameCallback(g)},g=(e,i)=>{d+=u>=0&&i.presentedFrames>u?i.presentedFrames-u:1,u=i.presentedFrames,p=!0,t.presented(0,n(i)),m||=r().totalVideoFrames!==a.totalVideoFrames,m?l=setTimeout(h,100):h()};return i&&h(),{reported:()=>p,stop:()=>{clearTimeout(l),i&&e.cancelVideoFrameCallback(c)},read(){let e=r(),t=e.totalVideoFrames<o||e.droppedVideoFrames<s,n=t?e.totalVideoFrames:e.totalVideoFrames-o,i=t?e.droppedVideoFrames:e.droppedVideoFrames-s;o=e.totalVideoFrames,s=e.droppedVideoFrames;let a=d-f;return f=d,{shown:n>0?Math.max(0,n-i):a,dropped:i}}}}var ba=`display`,xa=2e3,Sa=8,Ca=1e3,wa=.4,Ta=.8,Ea=.15,Da=5e-4,Oa=250;function ka(e){let t=[];for(let n=1;n<e.length;n++){let r=e[n]-e[n-1];r>0&&r<250&&t.push(r)}if(t.length<30)return null;let n=t.slice().sort((e,t)=>e-t),r=n.filter(e=>e<=1.5*n[Math.floor(n.length/10)]),i=r[r.length>>1];for(let n=0;n<2;n++){if(!(i>=1e3/Ca&&i<=1e3/Sa))return null;let n=Aa(e,i,t.length);if(n===null)return null;i=n}let a=1e3/i;return a>=Sa&&a<=Ca?a:null}function Aa(e,t,n){let r=[],i=[[0,e[0]]],a=0;for(let n=1;n<e.length;n++){let o=e[n]-e[n-1],s=Math.round(o/t);o<=0||o>=250||s<1||Math.abs(o-s*t)>wa*t?(r.push(i),i=[[0,e[n]]]):(i.push([i[i.length-1][0]+s,e[n]]),a++)}if(r.push(i),a<Ta*n)return null;let o=r.filter(e=>e.length>=3).map(e=>({r:e,n:e.reduce((e,t)=>e+t[0],0)/e.length,t:e.reduce((e,t)=>e+t[1],0)/e.length})),s=0,c=0,l=0;for(let{r:e,n:t,t:n}of o){for(let[r,i]of e)s+=(r-t)*(i-n),c+=(r-t)*(r-t);l+=e[e.length-1][0]}if(l<30||c===0)return null;let u=s/c,d=0,f=0;for(let{r:e,n:t,t:n}of o)for(let[r,i]of e)d+=(i-n-(r-t)*u)**2,f++;let p=Math.sqrt(d/f);return p>Ea*u||p/Math.sqrt(c)>1e-4*u?null:u}function ja(e){let t=Math.round(e),n=Math.round(e*1.001)*1e3/1001,r=Math.abs(n-e)<Math.abs(t-e)?n:t;return Math.abs(r-e)<=.001*r?r:Math.round(e*100)/100}function Ma(e,t,n){for(let r=1;e/r>=t;r++)if(e/r<=n)return e/r;return e<t?t:n}function Na(e,t){return e===`display`&&!(t&&t.min===t.max)}function Pa(e,t,n){if(e!==null&&e!==`display`){let t=parseFloat(e);return Number.isFinite(t)?t:null}return!n||!t||!Na(e,n)?null:Ma(t,n.min,n.max)}function Fa(e){let t=null,n=[],r=0,i=!1,a=xa,o=null,s=r=>{if(i=!1,n=[],r===null)return;let a=ja(r);(t===null||Math.abs(a-t)>Da*t)&&(t=a,e(t))},c=e=>{if(!i)return;n.push(e);let t=e-n[0];if(t>=a){a=t+Oa;let e=ka(n);if(e!==null||t>=8e3){s(e);return}}r=requestAnimationFrame(c)},l=()=>{i||document.visibilityState!==`visible`||(i=!0,n=[],a=xa,r=requestAnimationFrame(c))},u=()=>{document.visibilityState===`visible`?l():i&&(cancelAnimationFrame(r),i=!1,n=[])},d=()=>{o=window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`),o.addEventListener(`change`,f,{once:!0})},f=()=>{d(),l()},p=me(window.screen,EventTarget);return document.addEventListener(`visibilitychange`,u),document.addEventListener(`fullscreenchange`,l),p?.addEventListener(`change`,l),d(),l(),{rate:()=>t,measure:l,stop(){i&&cancelAnimationFrame(r),i=!1,document.removeEventListener(`visibilitychange`,u),document.removeEventListener(`fullscreenchange`,l),p?.removeEventListener(`change`,l),o.removeEventListener(`change`,f)}}}var Ia=[`encoder`,`framerate`,`video_crf`,`video_fullcolor`,`video_10bit`,`video_streaming_mode`,`jpeg_quality`,`paint_over_jpeg_quality`,`use_paint_over_quality`,`video_paintover_crf`,`video_paintover_burst_frames`,`video_bitrate`,`rate_control_mode`,`use_cpu`,`cpu_encode_threading`,`audio_bitrate`],La={video_fullcolor:`false`,video_10bit:`false`,framerate:`60`,video_crf:`25`,manual_resolution:`false`,manual_width:null,manual_height:null},Ra=[...new Set([...Object.keys(La),...Ia.filter(e=>e!==`encoder`)])],za=(e,t)=>({encoderPick:`${e(`encoder`)}_pick`,fallbackTab:`${e(`encoder`)}_pick_tab`,displayTab:`${t}_display_settings_tab`}),Ba=(e,t)=>`${e(t)}_pick`;function Va(e,t){let n=za(e,t);try{if(window.sessionStorage.getItem(n.fallbackTab)!==null||window.sessionStorage.getItem(n.displayTab)!==null)return;for(let t of[`encoder`,...Ra]){let n=e(t),r=window.localStorage.getItem(Ba(e,t));r!==null&&(r===``?window.localStorage.removeItem(n):window.localStorage.setItem(n,r),window.localStorage.removeItem(Ba(e,t)))}}catch{}}function Ha(e,t,n,r){let i={};try{for(let t of Ia){if(n[t]===void 0||n[t]===null)continue;let r=e(t),a=String(n[t]);if(window.localStorage.getItem(r)===a)continue;let o=Ba(e,t);window.localStorage.getItem(o)===null&&window.localStorage.setItem(o,window.localStorage.getItem(r)??``),window.localStorage.setItem(r,a),i[t]=n[t]}Object.keys(i).length>0&&window.sessionStorage.setItem(za(e,t).displayTab,r)}catch{}return i}function Ua(e,t){try{for(let n of t)(n===`encoder`||Ra.includes(n))&&window.localStorage.removeItem(Ba(e,n))}catch{}}li(),yr();var Wa=null,Ga=!1,Q=null;ei().then(e=>{if(Wa=e,e&&Ga&&Q)try{Q.sendDataChannelMessage(`SETTINGS,${JSON.stringify({keyboardLayout:e})}`)}catch{}}),oi(e=>{if(Ga&&Q)try{Q.sendDataChannelMessage(`SETTINGS,${JSON.stringify({color_scheme:e})}`)}catch{}});var Ka=0,qa=!0;function $(){let e=document.createElement(`style`);e.textContent=`
	body {
		background-color: #000000;
		font-family: sans-serif;
		margin: 0;
		padding: 0;
		overflow: hidden;
		background-color: #000;
		color: #fff;
	}

	#app {
		display: flex;
		flex-direction: column;
		height: calc(var(--vh, 1vh) * 100);
		width: 100%;
	}

	.video-container {
		flex-grow: 1;
		flex-shrink: 1;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		height: 100%;
		width: 100%;
		position: relative;
		overflow: hidden;
	}

	.video-container video,
	.video-container #overlayInput{
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
	}

	.video-container video {
		max-width: none;
		max-height: none;
		object-fit: contain;
	}

	.video-container #overlayInput {
		opacity: 0;
		z-index: 3;
		caret-color: transparent;
		background-color: transparent;
		color: transparent;
		pointer-events: auto;
		-webkit-user-select: none;
		border: none;
		outline: none;
		padding: 0;
		margin: 0;
	}

	.video-container #playButton {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		z-index: 10;
	}

	.video-container .status-bar {
		position: absolute;
		bottom: 0;
		left: 0;
		width: 100%;
		padding: 5px;
		background-color: rgba(0, 0, 0, 0.7);
		color: #fff;
		text-align: center;
		z-index: 5;
	}

	.loading-text {
		margin-top: 1em;
	}

	.hidden {
		display: none !important;
	}

	#playButton {
		padding: 15px 30px;
		font-size: 1.5em;
		cursor: pointer;
		background-color: rgba(0, 0, 0, 0.5);
		color: white;
		border: 1px solid rgba(255, 255, 255, 0.3);
		border-radius: 3px;
		backdrop-filter: blur(5px);
	`,document.head.appendChild(e)}function Ja(){let e,t=25,n=8e3,r=60,s=null,c=null,l=null,u=128e3,d=!1,f=!1,p=!1,m=(e,t)=>{e.push(t),e.length>1e3&&e.shift()},h=[],g=[];window.selkiesLogs={log:h,debug:g};let _=`connecting`,ee=`disabled`,te=!0,v=!0,ne=!0,re=[],ie=``,ae=`cbr`,y={gamepadState:`disconnected`,gamepadName:`none`},b={connectionStatType:`unknown`,connectionLatency:0,connectionVideoLatency:0,connectionAudioLatency:0,connectionAudioCodecName:`NA`,connectionAudioBitrate:0,connectionPacketsReceived:0,connectionPacketsLost:0,connectionBytesReceived:0,connectionBytesSent:0,connectionCodec:`unknown`,connectionVideoDecoder:`unknown`,connectionResolution:``,connectionFrameRate:0,connectionVideoBitrate:0,connectionAvailableBandwidth:0};var x=null;let oe=!1,se=null,le=0,de=!1,fe=!1;var me=null;let S=null,C=null,w=null,he=0,ge=!1,T=!1,_e=!1,ve=!1,E=null,ye=null,be=null,Se=500,Ce=!1,D,O=0;window.manualResolution=!1,window.fps=0,window.currentAudioBufferSize=0;let we=!1;var k=``,Te=!1,A=null;let j=null,M=new ma,N={key:``,track:void 0,element:void 0,current:!1,reading:!1},Oe=va(null),ke=null,Ae=0,je=new _a({transport:`webrtc`,send:e=>{let t=A&&A._send_channel;if(!t||t.readyState!==`open`)throw Error(`not connected`);A.sendDataChannelMessage(e)},isViewer:()=>R,onOpenChange:e=>{j=null,ke&&ke.stop(),ke=null,e&&(N.current=!1,Yr())}});var P=null;let Fe=null,Be=null,Ve=null,He=!1,We=96,Ke=!0,qe=!0,Ye=new Set,Xe=!1,Qe=!1,$e=!1,et=!1,nt=!1,rt=!1,it=`auto`,at=!0,ot=()=>{let e=A!==void 0&&A&&A.peerConnection&&A.peerConnection.sctp&&A.peerConnection.sctp.maxMessageSize||0;return(e>0?Math.min(e,1048576):262144)-512},st=`controller`,F=`viewer`,ct=null,ut=0,dt=null,I=null,ft=!0,mt=!1,ht=!0,gt=!0,_t=!1,L=!1,vt=!0,yt=new qr,bt=Yn(),xt=()=>bt.arm(),St=()=>bt.consume(),Ct=e=>yt.reencodePng(e).then(e=>e.result).catch(()=>Bn(e)),wt=(()=>{let e=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform===`MacIntel`&&navigator.maxTouchPoints>1,t=/Firefox|FxiOS/.test(navigator.userAgent),n=/CriOS/.test(navigator.userAgent);return((navigator.userAgentData&&navigator.userAgentData.brands||[]).some(e=>/Chromium|Google Chrome/.test(e.brand))||window.chrome!==void 0)&&!e&&!t&&!n})(),Tt=cr({isChromium:wt,canRead:()=>!!te,sendRequest:()=>A.sendDataChannelMessage(`REQUEST_CLIPBOARD`),digestBytes:async e=>{let{byteLength:t,hash:n}=await yt.hashBytes(e);return zn(t,n)}}),Et=tr(),Dt=ir({worker:yt,clipboardSync:Tt,writer:Et,toPng:Ct,canWriteLocal:()=>ne&&ee===`enabled`&&v,binaryEnabled:()=>vt,isChromium:wt,onPreview:(e,t)=>window.postMessage(or(e,t),window.location.origin),onImageWritten:e=>(console.log(`Successfully wrote image (${e}) from server to local clipboard.`),window.postMessage({type:`clipboardContentUpdate`,text:`Image (${e}) received from session and copied to clipboard.`},window.location.origin),Tt.captureLocalImageSig()),onImageWriteFailed:e=>ii(e)}),Ot=dr();if(Ot===`#shared`)dt=F,I=-1,ct=`shared`,ut=void 0;else if(Ot.startsWith(`#player`)){dt=F;let e=parseInt(Ot.substring(7),10);I=e||null,e>=2&&e<=4&&(ct=`player${e}`,ut=e-1)}else dt=st,I=1,ut=0;let R=ct!==null,kt=ct===`shared`,At=hr()!==``;kn({pad:!At&&dt===F&&Qt(I)!==null,input:!1});let jt=!1,Mt=Re(),Nt=null,Pt=(e,t)=>{try{window.localStorage.setItem(e,t)}catch(t){console.warn(`Selkies: could not persist '${e}' to localStorage:`,t)}},Ft=dr().startsWith(`#display2`)?`display2`:`primary`,It=null,Lt=!1,Rt=!1;function zt(){return An({useCssScaling:He,localScale:We/96,manual:window.manualResolution,displayId:Ft,layouts:It,shared:R,wayland:Lt})}let Bt=0,Vt=0,Ht=0;function Ut(){let e=zt();P&&P.setStreamDensity&&P.setStreamDensity(e);let t=Bt>0&&Math.abs(e-Bt)>1e-6;Bt=e,t&&Ft!==`primary`&&!window.manualResolution&&(console.log(`Stream density changed: ${e}.`),Or())}let Wt=[`framerate`,`video_crf`,`video_fullcolor`,`video_10bit`,`video_streaming_mode`,`use_cpu`,`cpu_encode_threading`,`video_paintover_crf`,`video_paintover_burst_frames`,`use_paint_over_quality`,`manual_resolution`,`manual_width`,`manual_height`,`encoder`,`scaleLocallyManual`,`use_browser_cursors`,`rate_control_mode`,`video_bitrate`,`force_aligned_resolution`,`scaling_dpi`],Gt=e=>{let t=`${Mt}_${e}`;return Ft===`display2`&&Wt.includes(e)?`${t}_${Ft}`:t};Va(Gt,Mt);let Kt=(e,t)=>{let n=Gt(e),r=window.localStorage.getItem(n);return r==null?t:parseInt(r)},qt=(e,t)=>{let n=Gt(e),r=window.localStorage.getItem(n),i=parseFloat(r??``);return r==null||isNaN(i)?t:i},Jt=(e,t)=>{let n=Gt(e);t==null?window.localStorage.removeItem(n):Pt(n,t.toString())},z=(e,t)=>{let n=Gt(e),r=window.localStorage.getItem(n);return r===null?t:r.toString().toLowerCase()===`true`},B=(e,t)=>{let n=Gt(e);t==null?window.localStorage.removeItem(n):Pt(n,t.toString())},V=(e,t)=>{let n=Gt(e);return window.localStorage.getItem(n)??t},H=(e,t)=>{let n=Gt(e);t==null?window.localStorage.removeItem(n):Pt(n,t.toString())};var Yt=e=>{var t=new Date;return`[`+(t.getHours()+`:`+t.getMinutes()+`:`+t.getSeconds())+`] `+e};let Xt=e=>{let t=L?16:2;return Math.floor(e/t)*t};function en(){let e=ht,t=dr().startsWith(`#display2`)||_t,n=t?!0:e;P&&typeof P.setUseBrowserCursors==`function`&&(console.log(`Applying effective cursor setting. Multi-monitor: ${t}, User Pref: ${e}, Final: ${n}`),P.setUseBrowserCursors(n));try{window.postMessage({type:`effectiveCursorState`,value:n},window.location.origin)}catch{}}function tn(){P&&typeof P.setRawPointerMotion==`function`&&P.setRawPointerMotion(gt)}let nn=1;function U(){P&&typeof P.setTrackpadSpeed==`function`&&P.setTrackpadSpeed(nn)}let rn=!0;function an(){P&&typeof P.setGamepadRumble==`function`&&P.setGamepadRumble(rn)}let on=!0;function sn(){P&&typeof P.setMacCmdAsCtrl==`function`&&P.setMacCmdAsCtrl(on)}let cn=!1;function ln(){P&&typeof P.setMacCtrlClickAsRightClick==`function`&&P.setMacCtrlClickAsRightClick(cn)}let un=!0,W=null;function dn(){P&&typeof P.setShortcutsEnabled==`function`&&P.setShortcutsEnabled(un)}function fn(e){return mi(Ti,e,{macDesktop:ze()},e=>V(e,null))}function pn(e){return mi(Ei,e,{macDesktop:ze()},e=>V(e,null))}function mn(e){return mi(Di,e,{macDesktop:ze()},e=>V(e,null))}function hn(e){let t=Gt(`useCssScaling`),n=window.localStorage.getItem(`${t}_explicit_choice`)===`true`,r=pi(hi,e,{manualActive:!!window.manual_resolution||window.manual_width>0},()=>n?window.localStorage.getItem(t):null);return hi.toServer(r)===!0}function G(){if(d=!1,E&&E.classList.add(`hidden`),A.playStream(),x&&x.readyState<HTMLMediaElement.HAVE_CURRENT_DATA)try{A.sendDataChannelMessage(`START_VIDEO`)}catch{}En(),gn()}let gn=async()=>{if(S===null){if(`wakeLock`in navigator)try{S=await navigator.wakeLock.request(`screen`),S.addEventListener(`release`,()=>{console.log(`Screen Wake Lock was released automatically.`),S=null}),console.log(`Screen Wake Lock is active.`)}catch(e){console.warn(`Could not acquire Wake Lock: ${String(pe(e))}, ${String(ue(e))}`)}else console.warn(`Wake Lock API is not supported by this browser.`)}},_n=async()=>{S!==null&&(await S.release(),S=null)},vn=null,yn=!1,bn=!1,xn=()=>{if(bn&&A)try{A.sendDataChannelMessage(document.hidden?`PAGE_HIDDEN`:`PAGE_SHOWN`)}catch{}},Sn=null,wn=0;function Tn(){Sn!==null&&(clearTimeout(Sn),Sn=null),wn=0}function En(){Sn!==null&&clearTimeout(Sn);let e=x?x.currentTime:0;Sn=setTimeout(()=>K(e),3e3)}function K(e){if(Sn=null,document.hidden||!A||jn||d||!Ke)wn=0;else if(x&&x.currentTime>e&&x.readyState>=HTMLMediaElement.HAVE_CURRENT_DATA)wn=0;else if(x&&x.paused&&x.play().catch(()=>{}),wn++,wn<=3){console.warn(`No video after connecting or resuming; resend attempt ${wn}/3.`);try{A.sendDataChannelMessage(`START_VIDEO`)}catch{}En()}else wn=0,oe||typeof window<`u`&&window.__selkiesModeSwitching||(console.warn(`[webrtc] no video after connecting or resuming; reconnecting in place.`),A.signaling.reconnect())}async function Dn(){if(xn(),document.hidden)Tn(),vn===null&&(vn=setTimeout(()=>{if(vn=null,document.hidden&&!yn&&A&&Ke){yn=!0;try{A.sendDataChannelMessage(`STOP_VIDEO`)}catch{}console.log(`Tab hidden: sent STOP_VIDEO to pause this peer's feed.`)}},250));else{if(vn!==null&&(clearTimeout(vn),vn=null),yn){if(yn=!1,A)try{A.sendDataChannelMessage(`START_VIDEO`)}catch{}console.log(`Tab visible: sent START_VIDEO to resume this peer's feed.`),En()}else x&&x.paused&&x.play().catch(()=>{});S===null&&await gn()}}async function On(){if(C&&x){if(!(`setSinkId`in HTMLMediaElement.prototype)||typeof x.setSinkId!=`function`)console.warn(`setSinkId not supported; cannot select audio output device.`);else try{await x.setSinkId(C),console.log(`Playback output set to device: ${C}`)}catch(e){console.error(`Failed to set audio output device: ${String(pe(e))}, ${String(ue(e))}`)}}}let jn=!1;function Mn(){ye&&!jn&&(ye.textContent=_&&_.charAt(0).toUpperCase()+_.slice(1),_==`connected`&&(ye.classList.add(`hidden`),E&&d&&E.classList.remove(`hidden`)))}function Nn(){if(!x)return;if(!ft){x.style.imageRendering!==`pixelated`&&(x.style.imageRendering=`pixelated`);return}let e=window.devicePixelRatio||1,t=x.getBoundingClientRect();wt&&Math.abs(x.videoWidth-t.width*e)<=16&&Math.abs(x.videoHeight-t.height*e)<=16?x.style.imageRendering!==`pixelated`&&(console.log(`Setting video rendering to 'pixelated' for sharp display.`),x.style.imageRendering=`pixelated`):x.style.imageRendering!==`auto`&&(console.log(`Setting video rendering to 'auto' for smooth upscaling.`),x.style.imageRendering=`auto`)}function Hn(e){console.log(`Sanitizing and storing settings based on server payload.`);let t={};for(let n in e){if(!Object.prototype.hasOwnProperty.call(e,n))continue;let r=e[n],i=ki(n),a=Gt(i),o=window.localStorage.getItem(a)===null;if(r.min!==void 0&&r.max!==void 0){let e=qt(i,Number(r.default));o?window[n]=e:e<r.min||e>r.max?(console.log(`Sanitizing '${n}': stored value ${e} out of range [${r.min}-${r.max}]. Reverting to server default ${r.default}.`),window.localStorage.removeItem(a),window[n]=r.default,t[n]=r.default):window[n]=e}else if(r.allowed!==void 0){let e=!isNaN(parseFloat(r.allowed[0])),s=e?Kt(i,parseInt(String(r.value),10)).toString():V(i,r.value),c=t=>{window[n]=e?parseInt(String(t),10):t};o?c(r.value):typeof s==`string`&&r.allowed.includes(s)?(c(s),e?Jt(i,parseInt(String(s),10)):H(i,s)):(console.log(`Sanitizing '${n}': stored "${s}" not in allowed [${r.allowed.join(`, `)}]. Reverting to server default "${r.value}".`),window.localStorage.removeItem(a),c(r.value),t[n]=r.value)}else if(typeof r.value==`boolean`){let e=r.value;if(r.locked){let r=z(i,!e);r!==e&&(console.log(`Sanitizing '${n}': setting is locked by server. Client value ${r} is being overwritten with ${e}.`),t[n]=e),window[n]=e}else if(o)window[n]=e,r.overridden&&(t[n]=e);else{let t=z(i,e);window[n]=t,B(i,t)}}else r.value!==void 0&&(window[n]=r.value)}return t}function Un(){try{return RTCRtpReceiver.getCapabilities(`video`).codecs.some(e=>/^video\/vp9$/i.test(e.mimeType)&&/(^|;)profile-id=1(;|$)/.test(e.sdpFmtpLine||``))}catch{return!1}}async function Wn(){let e=i(ie);a(e)&&!await Gn(e)&&z(`video_fullcolor`,!1)&&(console.warn(`[Selkies] full color (4:4:4) is off: this browser decodes ${e} 4:2:0 only over WebRTC.`),B(`video_fullcolor`,!1))}async function Gn(e){return e===`vp9`?Un():await De(e)}let Kn=!1;async function qn(){if(!window.video_fullcolor||R)return;let e=i(ie);a(e)&&!await Gn(e)&&window.video_fullcolor&&(Kn?console.error(`This session streams ${e} 4:4:4, which this browser cannot decode over WebRTC.`):(console.warn(`[Selkies] full color (4:4:4) is off: this browser decodes ${e} 4:2:0 only over WebRTC.`),window.video_fullcolor=!1,B(`video_fullcolor`,!1),Ir({video_fullcolor:!1},!1)))}function Jn(e,t){let n=RegExp(`^video/${e}$`,`i`),r=RegExp(`(^|;)profile-id=${t}(;|$)`);try{return RTCRtpReceiver.getCapabilities(`video`).codecs.some(e=>n.test(e.mimeType)&&r.test(e.sdpFmtpLine||``))}catch{return!1}}async function Xn(e,t){if(e===`av1`&&wt)return!1;if(e===`vp9`)return Jn(`vp9`,t?3:2);if(e===`h265`&&!t)return Jn(`h265`,2);if(e===`h264`&&!t)try{return RTCRtpReceiver.getCapabilities(`video`).codecs.some(e=>/^video\/h264$/i.test(e.mimeType)&&/profile-level-id=6e/i.test(e.sdpFmtpLine||``))}catch{return!1}return await Ne(e,t)}let Zn=e=>!!window.video_fullcolor&&a(e);async function Qn(){let e=i(ie);o(e)&&z(`video_10bit`,!1)&&(await Xn(e,z(`video_fullcolor`,!1)&&a(e))||(console.warn(`[Selkies] 10-bit is off: this browser decodes ${e} at 8 bits only over WebRTC.`),B(`video_10bit`,!1)))}let $n=!1;async function nr(){if(!window.video_10bit||R)return;let e=i(ie);o(e)&&!await Xn(e,Zn(e))&&window.video_10bit&&($n?console.error(`This session streams 10-bit ${e}, which this browser cannot decode over WebRTC.`):(console.warn(`[Selkies] 10-bit is off: this browser decodes ${e} at 8 bits only over WebRTC.`),window.video_10bit=!1,B(`video_10bit`,!1),Ir({video_10bit:!1},!1)))}function rr(){let e=x?x.getBoundingClientRect():null,t=(It||{})[Ft];return Rn({stream:x&&x.videoWidth>0?[x.videoWidth,x.videoHeight]:null,css:e&&e.width>0?[e.width,e.height]:null,realized:t?[t.w,t.h]:null,density:zt()})}function ar(){return Pa(window.localStorage.getItem(Gt(`framerate`)),c?c.rate():null,s)}function sr(){let e=ar();e!==null&&e!==l&&Ga&&(r=l=e,A.sendDataChannelMessage(`_arg_fps,${e}`))}function ur(){if(R){console.log(`Skipping sending client persisted settings in shared mode.`);return}let e=`${Mt}_`,t={};Vt=zt();let n=[`encoder`,`manual_resolution`,`audio_bitrate`,`video_bitrate`,`enable_binary_clipboard`,`rate_control_mode`,`video_crf`,`use_cpu`,`cpu_encode_threading`,`force_aligned_resolution`,`video_fullcolor`,`video_10bit`,`video_streaming_mode`,`use_paint_over_quality`,`video_paintover_crf`,`video_paintover_burst_frames`],r=[`manual_resolution`,`enable_binary_clipboard`,`use_cpu`,`cpu_encode_threading`,`video_fullcolor`,`video_10bit`,`video_streaming_mode`,`use_paint_over_quality`,`force_aligned_resolution`],i=[`audio_bitrate`,`video_crf`,`video_paintover_crf`,`video_paintover_burst_frames`,`video_bitrate`];for(let a in localStorage)if(Object.hasOwnProperty.call(localStorage,a)&&a.startsWith(e)){let o=a.substring(e.length),s=o;if(o.endsWith(`_display2`)){if(Ft!==`display2`)continue;s=o.slice(0,-9)}else if(Ft===`display2`&&Wt.includes(o))continue;if(n.includes(s)){if((s===`use_paint_over_quality`||s===`cpu_encode_threading`)&&localStorage.getItem(`${a}_explicit_choice`)!==`true`)continue;let e=localStorage.getItem(a);if(r.includes(s))e=e===`true`;else if(i.includes(s)&&(e=parseInt(e,10),isNaN(e)))continue;t[s]=e}}t.encoder!==void 0&&!Ee(String(t.encoder))&&(console.log(`Not asking for ${t.encoder}: this browser receives no such WebRTC codec.`),delete t.encoder),window.manualResolution&&D!=null&&O!=null&&(t.manual_resolution=!0,t.manual_width=Xt(D),t.manual_height=Xt(O)),t.scaling_dpi=_r(),l=ar(),l!==null&&(t.framerate=l),Wa&&(t.keyboardLayout=Wa),t.color_scheme=ri(),t.useCssScaling=He,t.displayScale=Ht=rr();try{let e=JSON.stringify(t);A.sendDataChannelMessage(`SETTINGS,${e}`),Ga=!0,console.log(`Sent initial settings to server:`,t)}catch(e){console.error(`Error constructing or sending initial settings:`,e)}}function fr(e,t,n){if(e<=0||t<=0){console.log(`Invalid target height or width`);return}let r=window.manualResolution?1:zt(),i=Xt(e*r),a=Xt(t*r);console.log(`applyManualStyle logicalWidth: ${i} logicalHeight: ${a}`),(x.width!==i||x.height!==a)&&(x.width=i,x.height=a,console.log(`Video Element set to: ${e}x${t}`));let o=x.parentElement,s=o.clientWidth,c=o.clientHeight;if(n){let n=e/t,r=s/c,i,a;n>r?(i=s,a=s/n):(a=c,i=c*n);let o=(c-a)/2,l=(s-i)/2;x.style.position=`absolute`,x.style.width=`${i}px`,x.style.height=`${a}px`,x.style.top=`${o}px`,x.style.left=`${l}px`,x.style.objectFit=`contain`,console.log(`Applied manual style (Scaled): CSS ${i}x${a}, Pos ${l},${o}`)}else{let n=window.devicePixelRatio||1,r=e/n,i=t/n,a=(c-i)/2,o=(s-r)/2;x.style.position=`absolute`,x.style.width=`${r}px`,x.style.height=`${i}px`,x.style.top=`${a}px`,x.style.left=`${o}px`,x.style.objectFit=`fill`,console.log(`Applied manual style (Exact): CSS ${r}x${i}, Pos ${o},${a}`)}Nn()}function pr(e,t){if(!x)return;let n=zt(),r=Xt(e*n),i=Xt(t*n);console.log(`resetToWinRes logicalWidth: ${r} logicalHeight: ${i}`),(x.width!==r||x.height!==i)&&(x.width=r,x.height=i,console.log(`Video Element set to: ${r}x${i}`)),x.style.position=`absolute`,x.style.width=`${Math.round(e)}px`,x.style.height=`${Math.round(t)}px`,x.style.top=`0px`,x.style.left=`0px`,x.style.objectFit=`fill`,Nn(),console.log(`Resized to window resolution: ${r}x${i} (css ${e}x${t})`)}function mr(){return window.manualResolution?Fn(D,O):Pn()}function _r(){return He&&!window.manualResolution?96:We}function vr(){try{A.sendDataChannelMessage(`s,${_r()}`)}catch{}}function yr(e){if(R||V(`scaling_dpi`,null)!==null)return!1;let t=mr();return t!==We&&(We=t,console.log(`DPI follows ${e}: scaling_dpi -> ${t}.`),window.postMessage({type:`scalingDpiFollowed`,value:t},window.location.origin),!0)}let br=window.devicePixelRatio||1;function xr(){let e=window.devicePixelRatio||1;e!==br&&(br=e,yr(`devicePixelRatio changed`)&&vr(),R||Nn())}function Sr(e,t){let n=window.manualResolution?1:zt(),[r,i]=Ln(Xt(e*n),Xt(t*n));return[Xt(r),Xt(i),n]}function q(e,t){if(R){console.log(`Skipping sending resolution in shared mode.`);return}let[n,r,i]=Sr(e,t);window.manualResolution||(Bt=i,Vt>0&&Math.abs(i-Vt)>1e-6&&setTimeout(()=>ur(),0));let a=`${n}x${r}`;me=[n,r],console.log(`Sending resolution to server: ${a}, Pixel Ratio Used: ${i}, useCssScaling: ${He}`),A.sendDataChannelMessage(`r,${a}`)}function wr(){window.addEventListener(`resize`,Er)}function Tr(){window.removeEventListener(`resize`,Er)}window.addEventListener(`resize`,()=>{window.manualResolution&&!R&&D>0&&O>0&&x&&x.parentElement&&fr(D,O,T)});function Er(){xr(),be=new Date,Ce===!1&&(Ce=!0,setTimeout(()=>{Dr()},Se))}function Dr(){+new Date-be<Se?setTimeout(()=>{Dr()},Se):(Ce=!1,Or())}function Or(){if(window.manualResolution||window.enable_resize===!1&&Ft!==`display2`)return;re=P.getWindowResolution();let e=zt();Bt=e,P&&P.setStreamDensity&&P.setStreamDensity(e),re=Ln(re[0],re[1],In/e),q(re[0],re[1]),pr(re[0],re[1])}(()=>{let e=null,t=()=>{xr(),!window.manualResolution&&!R&&Er(),n()},n=()=>{if(e)try{e.removeEventListener(`change`,t)}catch{}let n=window.devicePixelRatio||1;e=window.matchMedia(`(resolution: ${n}dppx)`),e.addEventListener(`change`,t,{once:!0})};n(),setInterval(()=>{(window.devicePixelRatio||1)!==br&&t()},1e3)})();function kr(){if(R)console.log(`Skipping loading last session settings in shared mode.`);else if(A&&vr(),P&&P.resumePointerEcho(),window.manualResolution&&D&&O)console.log(`Applying manual resolution: ${D}x${O}`),fr(D,O,T),dr().startsWith(`#display2`)&&q(D,O);else{console.log(`Applying window resolution`);let e=P.getWindowResolution();pr(e[0],e[1]),(window.enable_resize!==!1||Ft===`display2`)&&q(e[0],e[1]),wr()}}function Ar(){let e={type:`sidebarButtonStatusUpdate`,video:Ke,audio:qe,microphone:Qe,webcam:$e,gamepad:at};console.log(`Posting sidebarButtonStatusUpdate:`,e),window.postMessage(e,window.location.origin)}function jr(e,t=!1){A.setMicrophone(e,w).then(t=>{Qe=e&&t===!0,Ar()}).catch(n=>{console.error(`Microphone toggle failed:`,n),Qe=!1,e&&t&&Je(n)&&(nt=!0),Ar()})}async function Mr(e=!1){if(!(R||!A||$e||et)){et=!0;try{let t=await A.setWebcam(!0,null,{codec:it});if(t){let e=A.webcamTrack;e&&e.addEventListener(`ended`,()=>{$e&&Nr()}),$e=!0}else $e=!1,t===!1&&e&&(rt=!0)}catch(t){console.error(`Webcam capture error:`,t),$e=!1,e&&Je(t)&&(rt=!0)}finally{et=!1}Ar()}}function Nr(){A&&A.setWebcam(!1).catch(()=>{}),$e&&($e=!1,Ar())}function Pr(){if(P&&P.gamepadManager){if(R)return P.gamepadManager.enable(),console.log(`Shared mode: Gamepad control message received, ensuring its GamepadManager remains active for polling.`),!0;if(at)return P.gamepadManager.enable(),console.log(`Primary mode: Gamepad toggle ON. Enabling GamepadManager polling.`),!0;P.gamepadManager.disable(),console.log(`Primary mode: Gamepad toggle OFF. Disabling GamepadManager polling.`)}else console.warn(`Client: input.gamepadManager not found in 'gamepadControl' message handler`);return!1}function Fr(e){if(e.origin!==window.location.origin){console.warn(`Received message from unexpected origin`);return}let t=e.data;switch(t.type){case`statsOpen`:je.setOpen(t.open);break;case`setScaleLocally`:if(R)break;typeof t.value==`boolean`?(T=t.value,B(`scaleLocallyManual`,T),console.log(`Set scaleLocallyManual to ${T} and persisted.`),window.manualResolution&&D&&O&&fr(D,O,T)):console.warn(`Invalid value received for setScaleLocally:`,t.value);break;case`resetResolutionToWindow`:if(R)break;console.log(`Resetting to window size`),window.manualResolution=!1,O=D=0,Jt(`manual_width`,null),Jt(`manual_height`,null),B(`manual_resolution`,!1),yr(`manual resolution cleared`),wr(),Or(),vr();break;case`setManualResolution`:{if(R)break;if(window.enable_resize===!1&&Ft!==`display2`){console.log(`setManualResolution ignored: the server keeps this display's size (enable_resize=false).`);break}let e=parseInt(String(t.width),10),n=parseInt(String(t.height),10);if(isNaN(e)||e<=0||isNaN(n)||n<=0){console.error(`Received invalid width/height for setManualResolution:`,t);break}console.log(`Setting manual resolution: ${e}x${n}`),window.manualResolution=!0,D=e,O=n,Jt(`manual_width`,D),Jt(`manual_height`,O),B(`manual_resolution`,!0),Tr(),yr(`manual resolution set`),q(D,O),vr(),fr(D,O,T);break}case`setUseCssScaling`:if(R)break;if(typeof t.value==`boolean`){let e=He!==t.value;if(He=t.value,t.persist!==!1&&B(`useCssScaling`,He),console.log(`Set useCssScaling to ${He}${t.persist===!1?`.`:` and persisted.`}`),P&&typeof P.updateCssScaling==`function`&&P.updateCssScaling(He),e){if(Nn(),window.manualResolution&&D!=null&&O!=null)q(D,O),fr(D,O,T);else if(!R&&P&&(window.enable_resize!==!1||Ft===`display2`)){let e=P.getWindowResolution(),t=Xt(e[0]),n=Xt(e[1]);q(t,n),pr(t,n)}vr()}}else console.warn(`Invalid value received for setUseCssScaling:`,t.value);break;case`settings`:console.log(`Received settings msg from dashboard:`,t.settings),Ir(t.settings);break;case`command`:if(R)break;if(!qa){console.log(`Command sending suppressed: server has command_enabled=false; not sending 'cmd,'.`);break}if(t.value!==null&&t.value!==void 0){let e=t.value;console.log(`Received 'command' message with value: "${e}"`),A.sendDataChannelMessage(`cmd,${e}`)}else console.warn(`Received invalid command from dashboard: ${t.value}`);break;case`apps`:if(R||!qa)break;t.value&&typeof t.value==`object`&&A.sendDataChannelMessage(`apps,${JSON.stringify(t.value)}`);break;case`pipelineControl`:if(t.pipeline===`microphone`&&R){console.log(`Shared mode: Microphone control blocked.`);break}if(t.pipeline===`microphone`&&A&&typeof A.setMicrophone==`function`)Ye.add(`microphone`),nt=!1,jr(!!t.enabled);else if(t.pipeline===`video`&&R){console.log(`Shared mode: Video pipelineControl blocked.`);break}else if(t.pipeline===`video`&&A){Ye.add(`video`);let e=!!t.enabled;try{A.sendDataChannelMessage(e?`START_VIDEO`:`STOP_VIDEO`),Ke=e,window.postMessage({type:`pipelineStatusUpdate`,video:e},window.location.origin),Ar()}catch(e){console.error(`Video toggle failed:`,e)}}else if(t.pipeline===`audio`){if(Ye.add(`audio`),!x)break;let e=!!t.enabled;if(x.muted=!e,qe=e,A)try{A.sendDataChannelMessage(e?`START_AUDIO`:`STOP_AUDIO`)}catch(e){console.error(`Audio toggle failed:`,e)}window.postMessage({type:`pipelineStatusUpdate`,audio:e},window.location.origin),Ar()}else if(t.pipeline===`webcam`){if(R){console.log(`Shared mode: Webcam control blocked.`);break}Ye.add(`webcam`),rt=!1,t.enabled?Mr():Nr()}break;case`gamepadControl`:{console.log(`Received gamepad control message: enabled=${t.enabled}`);let e=t.enabled;Ye.add(`gamepad`),at!==e&&(at=e,B(`isGamepadEnabled`,at),Ar(),Pr());break}case`clipboardUpdateFromUI`:if(console.log(`Received clipboardUpdateFromUI message.`),R){console.log(`Shared mode: Clipboard write to server blocked.`);break}Zr.sendExplicit(t.text);break;case`printRequest`:$i(t.url);break;case`clipboardCopySecret`:Dt.copySecret();break;case`clipboardImageUpdate`:if(R){console.log(`Shared mode: Clipboard image write to server blocked.`),J(`viewers cannot set the clipboard`,`clipboardSkipReadonly`);break}if(!t.imageBlob){J(`no image selected`,`clipboardSkipNoImage`);break}if(!vt){J(`image clipboard is disabled on the server (enable_binary_clipboard)`,`clipboardSkipBinaryDisabled`);break}Zr.sendExplicit(t.imageBlob,t.imageBlob.type||`image/png`,J).catch(e=>{console.warn(`Failed to send uploaded clipboard image:`,e),J(`send failed: `+e.message,`clipboardSkipSendFailed`)});break;case`audioDeviceSelected`:t.context===`output`&&t.deviceId?(C=t.deviceId,On()):t.context===`input`&&t.deviceId&&(w=t.deviceId,Qe&&A&&typeof A.setMicrophone==`function`&&A.setMicrophone(!1).then(()=>A.setMicrophone(!0,w)).catch(e=>{console.error(`Microphone device switch failed:`,e),Qe=!1,Ar()}));break;case`requestFullscreen`:case`requestGamingMode`:{let e=t.type===`requestGamingMode`;p=e,P&&e&&typeof P.enterGamingMode==`function`?P.enterGamingMode():P?P.enterFullscreen():document.fullscreenElement===null&&document.documentElement.requestFullscreen(e?{keyboardLock:`browser`}:void 0).catch(()=>{});break}case`setSynth`:P&&typeof P.setSynth==`function`&&P.setSynth(t.value===!0);break;case`showVirtualKeyboard`:if(R)break;Mi(document.getElementById(`overlayInput`));break;case`setAntiAliasing`:typeof t.value==`boolean`?(ft=t.value,B(`antiAliasingEnabled`,ft),Nn()):console.warn(`Invalid value received for setAntiAliasing:`,t.value);break;case`setUseBrowserCursors`:typeof t.value==`boolean`?(ht=t.value,B(`use_browser_cursors`,t.value),en()):console.warn(`Invalid value received for setUseBrowserCursors:`,t.value);break;case`setRawPointerMotion`:typeof t.value==`boolean`?(gt=t.value,B(`raw_pointer_motion`,t.value),tn()):console.warn(`Invalid value received for setRawPointerMotion:`,t.value);break;case`setTrackpadSpeed`:typeof t.value==`number`&&Number.isFinite(t.value)?(nn=t.value,H(`trackpad_speed`,String(t.value)),U()):console.warn(`Invalid value received for setTrackpadSpeed:`,t.value);break;case`setGamepadRumble`:typeof t.value==`boolean`?(rn=t.value,B(`gamepad_rumble`,t.value),an()):console.warn(`Invalid value received for setGamepadRumble:`,t.value);break;case`setMacCmdAsCtrl`:typeof t.value==`boolean`?(on=t.value,B(`mac_cmd_as_ctrl`,t.value),sn()):console.warn(`Invalid value received for setMacCmdAsCtrl:`,t.value);break;case`setMacCtrlClickAsRightClick`:typeof t.value==`boolean`?(cn=t.value,B(`mac_ctrl_click_as_right_click`,t.value),ln()):console.warn(`Invalid value received for setMacCtrlClickAsRightClick:`,t.value);break;case`touchinput:trackpad`:P&&typeof P.setTrackpadMode==`function`&&(mt=!0,B(`trackpadMode`,!0),P.setTrackpadMode(!0));break;case`touchinput:touch`:P&&typeof P.setTrackpadMode==`function`&&(mt=!1,B(`trackpadMode`,!1),P.setTrackpadMode(!1))}}function Ir(e,i){let a=i?()=>{}:Jt,o=i?()=>{}:B,s=i?()=>{}:H;if(i||Ua(Gt,Object.keys(e)),e.webcam_encoder!==void 0){let t=String(e.webcam_encoder);Ii.includes(t)&&t!==it&&(it=t,s(`webcam_encoder`,t),A&&$e&&A.setWebcamCodec(t).catch(()=>{}))}if(e.debug!==void 0){_e=e.debug===!0,B(`debug`,_e),console.log(`Applied debug setting: ${_e}. Reloading...`),setTimeout(()=>{window.location.reload()},700);return}let c={};if(e.video_fullcolor!==void 0&&(c.video_fullcolor=!!e.video_fullcolor),e.video_10bit!==void 0&&(c.video_10bit=!!e.video_10bit),e.video_streaming_mode!==void 0&&(c.video_streaming_mode=!!e.video_streaming_mode),e.use_paint_over_quality!==void 0&&(c.use_paint_over_quality=!!e.use_paint_over_quality),e.video_paintover_crf!==void 0&&(c.video_paintover_crf=parseInt(String(e.video_paintover_crf),10)),e.video_paintover_burst_frames!==void 0&&(c.video_paintover_burst_frames=parseInt(String(e.video_paintover_burst_frames),10)),e.force_aligned_resolution!==void 0&&(c.force_aligned_resolution=!!e.force_aligned_resolution),e.use_cpu!==void 0&&(c.use_cpu=!!e.use_cpu),e.cpu_encode_threading!==void 0&&(c.cpu_encode_threading=!!e.cpu_encode_threading),e.encoder!==void 0&&(c.encoder=e.encoder),e.displayPosition!==void 0&&(c.displayPosition=e.displayPosition),e.video_bitrate!==void 0&&(n=parseInt(String(e.video_bitrate),10),A.sendDataChannelMessage(`vb,${n}`),a(`video_bitrate`,n),i||Ge(Ft)),e.framerate!==void 0){let t=e.framerate===ba;s(`framerate`,t?ba:String(parseFloat(String(e.framerate))));let n=t?ar():parseFloat(String(e.framerate));typeof n==`number`&&Number.isFinite(n)&&(r=l=n,A.sendDataChannelMessage(`_arg_fps,${n}`))}if(e.audio_bitrate!==void 0&&(u=parseInt(String(e.audio_bitrate)),A.sendDataChannelMessage(`ab,${u}`),a(`audio_bitrate`,u)),e.encoder!==void 0&&(ie=String(e.encoder),s(`encoder`,ie),console.log(`Encoder switched to:`,ie)),e.scaling_dpi!==void 0){let t=parseInt(String(e.scaling_dpi),10);!isNaN(t)&&t>0&&(We=t,vr(),He&&!window.manualResolution&&!R&&Or())}if(e.enable_binary_clipboard!==void 0&&(vt=!!e.enable_binary_clipboard,A.sendDataChannelMessage(`_ebc,${vt}`),o(`enable_binary_clipboard`,vt),console.log(`Binary clipboard support ${vt?`enabled`:`disabled`}`)),e.keyboard_shortcuts!==void 0&&(un=!!e.keyboard_shortcuts,o(`keyboard_shortcuts`,un),dn()),e.print_auto!==void 0&&W&&(W.setAutomatic(e.print_auto===!0),o(`print_auto`,!!e.print_auto)),e.clipboard_seamless!==void 0&&(ne=!!e.clipboard_seamless,o(`clipboard_seamless`,ne)),e.clipboard_in_enabled!==void 0&&(te=!!e.clipboard_in_enabled,o(`clipboard_in_enabled`,te)),e.clipboard_out_enabled!==void 0&&(v=!!e.clipboard_out_enabled,o(`clipboard_out_enabled`,v)),e.use_css_scaling!==void 0&&Fr({origin:window.location.origin,data:{type:`setUseCssScaling`,value:!!e.use_css_scaling,persist:!i}}),e.use_browser_cursors!==void 0&&(ht=!!e.use_browser_cursors,en()),e.raw_pointer_motion!==void 0&&(gt=!!e.raw_pointer_motion,tn()),e.mac_cmd_as_ctrl!==void 0&&(on=!!e.mac_cmd_as_ctrl,sn()),e.mac_ctrl_click_as_right_click!==void 0&&(cn=!!e.mac_ctrl_click_as_right_click,ln()),e.rate_control_mode!==void 0&&(ae=String(e.rate_control_mode),A.sendDataChannelMessage(`_rc,${ae}`),Rr(ae),s(`rate_control_mode`,ae),console.log(`Rate control mode set to ${ae}`)),e.video_crf!==void 0&&(t=parseInt(String(e.video_crf),10),A.sendDataChannelMessage(`_crf,${t}`),a(`video_crf`,t),console.log(`Video CRF set to ${t}`)),e.force_aligned_resolution!==void 0){if(L=!!e.force_aligned_resolution,o(`force_aligned_resolution`,L),window.manualResolution&&D!=null&&O!=null)q(D,O);else if(!R&&P&&(window.enable_resize!==!1||Ft===`display2`)){let e=P.getWindowResolution();q(e[0],e[1])}}if(!i){let i=Object.keys(e).filter(e=>Ia.includes(e)),a={framerate:r,video_bitrate:n,audio_bitrate:u,video_crf:t,rate_control_mode:ae};for(let e of i)c[e]===void 0&&a[e]!==void 0&&(c[e]=a[e]);i.length>0&&(c.picked=i)}Object.keys(c).length>0&&A.sendDataChannelMessage(`SETTINGS,${JSON.stringify(c)}`)}function Lr(e){if(R)return;let i=Ha(Gt,Mt,e,`${new Date().toISOString()} the settings of a display it shares`);if(Object.keys(i).length===0)return;console.log(`[display] Streaming with what the display does:`,i);for(let[e,t]of Object.entries(i))window[e]=t;i.encoder!==void 0&&(ie=String(i.encoder)),i.video_crf!==void 0&&(t=parseInt(String(i.video_crf),10)),i.video_bitrate!==void 0&&(n=parseInt(String(i.video_bitrate),10)),i.audio_bitrate!==void 0&&(u=parseInt(String(i.audio_bitrate),10)),i.rate_control_mode!==void 0&&(ae=String(i.rate_control_mode));let a=parseFloat(String(i.framerate));Number.isFinite(a)&&(r=l=a),Nt&&window.postMessage({type:`serverSettings`,payload:{...Nt}},window.location.origin)}function Rr(e){e===`cbr`?A.sendDataChannelMessage(`vb,${n}`):e===`crf`&&A.sendDataChannelMessage(`_crf,${t}`)}let zr=Cr({canUpload:()=>!R}),Br=zr.handleRequestFileUpload,Vr=zr.handleFileInputChange,Hr=zr.handleDragOver,Ur=zr.handleDrop;function Wr(e){if(N.reading||N.current&&N.key===e)return;let t=A&&A.element,n=t&&t.srcObject instanceof MediaStream?t.srcObject.getVideoTracks()[0]:void 0;if(!t||!n||n.readyState!==`live`)return;e!==N.key&&(N={key:e,track:void 0,element:void 0,current:!1,reading:!1});try{let e=new VideoFrame(t);N.element=e.format,e.close()}catch{}if(typeof MediaStreamTrackProcessor!=`function`){N.current=N.element!==void 0;return}let r=n.clone(),i=new MediaStreamTrackProcessor({track:r}).readable.getReader();N.reading=!0,Promise.race([i.read(),new Promise(e=>setTimeout(e,2e3))]).then(t=>{let n=t&&t.value;n&&(N.key===e&&(N.track=n.format,N.current=!0),n.close())}).catch(()=>{}).finally(()=>{N.reading=!1,i.cancel().catch(()=>{}),r.stop()})}function Gr(e){let t=e.reports.videoRTP||{},n=e.reports.candidatePairs[e.reports.selectedCandidatePairId]||{},r=e.reports.localCandidates[n.localCandidateId]||{},i=e.reports.remoteCandidates[n.remoteCandidateId]||{},a=e.video.codecName===`NA`?``:e.video.codecName,o=e.video.frameWidth,s=e.video.frameHeight,c=((e.reports.codecs[t.codecId]||{}).sdpFmtpLine||``).replace(/\s/g,``),l=`video/${a}${c?`;${c}`:``}`,u=`${l}:${o}x${s}`;if(a&&o>0){let t=e.video.framesPerSecond;M.ask({type:`webrtc`,video:{contentType:l,width:o,height:s,bitrate:8e6,framerate:t>0?t:60}},u),Wr(u)}let d=N.key===u?N:{},f=r.candidateType===`relay`||i.candidateType===`relay`?`relay`:i.candidateType;je.setClient(Object.assign({sink:`<video> element`,codec:a,resolution:o>0?`${o}x${s}`:``,path:f?`${f} ${r.relayProtocol||r.protocol||``}`.trim():``},ga({implementation:t.decoderImplementation,powerEfficient:t.powerEfficientDecoder,trackFormat:d.track,elementFormat:d.element,capable:M.efficient})))}function Kr(e,t,n){let r=e.reports.videoRTP||{},i=e.reports.audioRTP||{},a={at:performance.now(),bytes:(r.bytesReceived||0)+(i.bytesReceived||0),framesDecoded:r.framesDecoded||0,totalDecodeTime:r.totalDecodeTime||0,jitterBufferDelay:r.jitterBufferDelay||0,jitterBufferEmittedCount:r.jitterBufferEmittedCount||0,audioJitterBufferDelay:i.jitterBufferDelay||0,audioJitterBufferEmittedCount:i.jitterBufferEmittedCount||0,micBytes:(e.reports.outbound.audio||{}).bytesSent||0,webcamBytes:(e.reports.outbound.video||{}).bytesSent||0},o={framesDropped:r.framesDropped||0,nack:r.nackCount||0,pli:r.pliCount||0,freezes:r.freezeCount||0,received:(r.packetsReceived||0)+(i.packetsReceived||0),lost:(r.packetsLost||0)+(i.packetsLost||0)},s=j,c=!!s&&s.pc!==n,l=s?c?Object.fromEntries(Object.keys(o).map(e=>[e,s.opened[e]-s.counts[e]])):s.opened:o;if(j=Object.assign({pc:n,counts:o,opened:l},a),!s){!ke&&x&&(Oe.reset(),Ae=0,ke=ya(x,Oe,e=>typeof e.receiveTime==`number`?e.presentationTime-e.receiveTime:NaN));return}if(je.noteBytes(c?a.bytes:Math.max(0,a.bytes-s.bytes)),c){Oe.take(),ke&&(Ae+=ke.read().dropped);return}let u=(a.at-s.at)/1e3,d=(e,t)=>t>0?Math.round(1e3*e/t*100)/100:0,f=(e,t)=>t>0?Math.round(100*e/t*100)/100:0,p=e=>u>0?Math.round(e*8/1e3/u):0,m=o.lost-l.lost,h=Oe.take(),g=ke?ke.read():{shown:0,dropped:0};Ae+=g.dropped;let _={fps:ke&&ke.reported()&&u>0?Math.round(g.shown/u*10)/10:e.video.framesPerSecond||0,rtt_ms:Math.round(t*10)/10,decode_ms:d(a.totalDecodeTime-s.totalDecodeTime,a.framesDecoded-s.framesDecoded),jitter_buffer_ms:d(a.jitterBufferDelay-s.jitterBufferDelay,a.jitterBufferEmittedCount-s.jitterBufferEmittedCount),audio_buffer_ms:d(a.audioJitterBufferDelay-s.audioJitterBufferDelay,a.audioJitterBufferEmittedCount-s.audioJitterBufferEmittedCount),packet_loss_percent:f(m,o.received-l.received+m),frames_dropped:o.framesDropped-l.framesDropped,frames_not_shown:Ae,nacks:o.nack-l.nack,keyframe_requests:o.pli-l.pli,freezes:o.freezes-l.freezes};h.delays>0&&(_.present_ms=Math.round(h.delaySum/h.delays*100)/100),e.reports.outbound.audio&&a.micBytes>s.micBytes&&(_.mic=`Opus, ${p(a.micBytes-s.micBytes)} kbps`);let ee=e.reports.outbound.video;if(ee&&a.webcamBytes>s.webcamBytes){let e=ee.qualityLimitationReason&&ee.qualityLimitationReason!==`none`?`, limited by ${ee.qualityLimitationReason}`:``;_.webcam=`${ee.frameWidth||0}x${ee.frameHeight||0} at ${Math.round(ee.framesPerSecond||0)} fps, ${p(a.webcamBytes-s.webcamBytes)} kbps${e}`}je.clientSample(_)}function Jr(){if(R){console.log(`Shared mode detected, skipping stats watch setup.`);return}var e=0,t=0,n=0,r=0,i=0,a=0,o=new Date().getTime()/1e3;if(Be!==null)return;Te=!0;let s=!1,c=async()=>{if(Fe=null,s)return;s=!0;let l=!1;var u=new Date().getTime()/1e3;try{let s=A.peerConnection,c=await A.getConnectionStats();b={};let d=c.general.currentRoundTripTime===null?he:c.general.currentRoundTripTime*1e3;b.connectionPacketsReceived=c.general.packetsReceived,b.connectionPacketsLost=c.general.packetsLost,b.connectionStatType=c.general.connectionType,b.connectionBytesReceived=(c.general.bytesReceived*1e-6).toFixed(2)+` MBytes`,b.connectionBytesSent=(c.general.bytesSent*1e-6).toFixed(2)+` MBytes`,b.connectionAvailableBandwidth=(parseInt(String(c.general.availableReceiveBandwidth))/1e6).toFixed(2)+` mbps`,b.connectionCodec=c.video.codecName,b.connectionVideoDecoder=c.video.decoder,b.connectionResolution=c.video.frameWidth+`x`+c.video.frameHeight,b.connectionFrameRate=c.video.framesPerSecond,b.connectionVideoBitrate=((c.video.bytesReceived-e)/(u-o)*8/1e6).toFixed(2),e=c.video.bytesReceived,b.connectionAudioCodecName=c.audio.codecName,b.connectionAudioBitrate=((c.audio.bytesReceived-t)/(u-o)*8/1e3).toFixed(2),t=c.audio.bytesReceived,b.connectionAudioConcealedSamples=c.audio.concealedSamples,b.connectionAudioConcealmentEvents=c.audio.concealmentEvents,b.connectionAudioTotalSamplesReceived=c.audio.totalSamplesReceived,b.connectionAudioPacketsDiscarded=c.audio.packetsDiscarded,o=u,b.connectionVideoLatency=parseInt(String(Math.round(d+(1e3*(c.video.jitterBufferDelay-n)/(c.video.jitterBufferEmittedCount-r)||0)))),n=c.video.jitterBufferDelay,r=c.video.jitterBufferEmittedCount,b.connectionAudioLatency=parseInt(String(Math.round(d+(1e3*(c.audio.jitterBufferDelay-i)/(c.audio.jitterBufferEmittedCount-a)||0))));let f=1e3*(c.audio.jitterBufferDelay-i)/(c.audio.jitterBufferEmittedCount-a)||0;window.currentAudioBufferSize=Math.max(0,Math.round(f/20)),i=c.audio.jitterBufferDelay,a=c.audio.jitterBufferEmittedCount,b.connectionLatency=Math.max(b.connectionVideoLatency,b.connectionAudioLatency),window.fps=b.connectionFrameRate,Gr(c),je.open&&(l=j===null,Kr(c,d,s)),we&&A.sendDataChannelMessage(`_stats_video,${JSON.stringify(c.allReports)}`)}catch(e){A!==null&&console.warn(`Error collecting connection stats:`,e)}finally{if(s=!1,Be===c&&Fe===null){let e=we?1e3:5e3;je.open&&(e=j===null?0:l?500:1e3),Fe=setTimeout(c,e)}}};Be=c,Fe=setTimeout(c,1e3)}function Yr(){Be!==null&&(Fe!==null&&(clearTimeout(Fe),Fe=null),Be())}let Zr=er({isChromium:wt,getDeferredWriteInFlight:()=>Et.getInFlight(),isSharedMode:()=>R,canSync:()=>ee===`enabled`&&!!window.clipboard_enabled&&ne,canRead:()=>!!te,binaryEnabled:()=>!!vt,sendClipboardData:(e,t,n)=>ai(e,t,n),clipboardSync:Tt}),Qr=()=>Zr.readAndSend(),$r=()=>Zr.maybeInitial(),ei=lr({isChromium:wt,clipboardSync:Tt,sendClipboardData:(e,t)=>ai(e,t),canSync:()=>!R&&ee===`enabled`&&!!window.clipboard_enabled&&ne,canRead:()=>!!te,canWrite:()=>!!v,binaryEnabled:()=>!!vt,getSendInFlight:()=>Zr.getSendInFlight(),getDeferredWriteLanding:()=>Et.getLanding(),hasPendingServerWrite:()=>Et.hasPending(),readLocalClipboard:Qr});async function ti(){A.sendDataChannelMessage(`kr`),wt&&Qr()}function ni(){A.sendDataChannelMessage(`kr`)}function J(e,t){console.warn(`Clipboard image upload skipped: `+e),window.postMessage({type:`fileUpload`,payload:{status:`warning`,fileName:`clipboard-image`,message:e,code:t}},window.location.origin)}function ii(e){let t=Vn()||e&&e.message||String(e);console.error(`Failed to write the session image to the local clipboard:`,e),window.postMessage({type:`fileUpload`,payload:{status:`warning`,fileName:`clipboard-image`,message:t,code:`clipboardImageWriteFailed`}},window.location.origin)}async function ai(e,t=`text/plain`,n=null){let r=(e,t)=>{n&&n(e,t)};if(e==null){r(`nothing to send`,`clipboardSkipNoImage`);return}if(ee!==`enabled`||window.clipboard_enabled===void 0){r(`the session has not reported its clipboard policy yet`,`clipboardSkipNotConnected`);return}if(!window.clipboard_enabled){r(`the server has the clipboard turned off`,`clipboardSkipDisabled`);return}if(!te){r(`the client-to-session clipboard is turned off`,`clipboardSkipInDisabled`);return}if(!A||!A.dataChannelOpen()){r(`not connected`,`clipboardSkipNotConnected`);return}let i=e instanceof ArrayBuffer||e instanceof Uint8Array,a;i?a=e instanceof Uint8Array?e:new Uint8Array(e):(a=new TextEncoder().encode(e),t=`text/plain`);let o=e;if(i)try{let{byteLength:e,hash:t}=await yt.hashBytes(a.slice().buffer);o=zn(e,t)}catch{}if(!Tt.shouldSend(o,t))r(`already the current clipboard`,`clipboardSkipUnchanged`);else try{if(await Xr(a,t,{worker:yt,send:e=>A.sendDataChannelMessage(e),waitDrain:async()=>(typeof A.waitForDataChannelDrain==`function`&&await A.waitForDataChannelDrain(65536),!0),chunkRawBytes:Math.min(16383,Math.max(1,Math.floor(ot()*3/4))),nextTid:()=>++Ka}),!A.dataChannelOpen()){r(`connection lost during send`,`clipboardSkipSendFailed`);return}Tt.markSynced(o,t)}catch(e){console.error(`Error sending clipboard data:`,e),r(`send failed: `+(ue(e)||String(e)),`clipboardSkipSendFailed`)}}return{initialize(){$();let i=document.getElementById(`app`),o=document.createElement(`div`);o.className=`video-container`,E=document.createElement(`button`),E.id=`playButton`,E.textContent=`Play Stream`,E.classList.add(`hidden`),E.addEventListener(`click`,G),ye=document.createElement(`div`),ye.id=`status-display`,ye.className=`status-bar`,ye.textContent=`Connecting...`;let l=document.createElement(`input`);l.type=`search`,l.readOnly=!1,l.autocomplete=`off`,l.inputMode=`none`,l.virtualKeyboardPolicy=`manual`,l.setAttribute(`autocorrect`,`off`),l.setAttribute(`autocapitalize`,`off`),l.setAttribute(`spellcheck`,`false`),l.id=`overlayInput`,x=document.createElement(`video`),x.id=`stream`,x.className=`video`,x.autoplay=!0,x.playsInline=!0,x.addEventListener(`playing`,()=>{d&&!x.paused&&(d=!1,E&&E.classList.add(`hidden`),En())}),x.addEventListener(`pause`,()=>{!document.hidden&&A&&x.srcObject instanceof MediaStream&&(d=!0,Mn())}),x.addEventListener(`resize`,()=>{let e=x.videoWidth,t=x.videoHeight;e>0&&t>0&&me&&(window.streamResolutionDiverged=e!==me[0]||t!==me[1]),R||Nn(),Ga&&!R&&Ht>0&&Math.abs(rr()-Ht)>1e-6&&ur()});let ue=document.createElement(`input`);ue.type=`file`,ue.id=`globalFileInput`,ue.multiple=!0,ue.style.display=`none`,document.body.appendChild(ue),ue.addEventListener(`change`,Vr),o.appendChild(x),o.appendChild(E),o.appendChild(ye),o.appendChild(l),i.appendChild(o),ji(),e=`webrtc`,_e=z(`debug`,!1),ve=z(`turn_switch`,!1),ge=z(`resize_remote`,ge),T=z(`scaleLocallyManual`,!ge),n=Kt(`video_bitrate`,n),r=qt(`framerate`,r),u=Kt(`audio_bitrate`,u),!R&&!c&&(window.displayRefreshRate=null,c=Fa(e=>{window.displayRefreshRate=e,window.postMessage({type:`displayRefresh`,rate:e},window.location.origin),sr()})),window.manualResolution=z(`manual_resolution`,!1),at=z(`isGamepadEnabled`,!0),D=Kt(`manual_width`,null),O=Kt(`manual_height`,null),ie=V(`encoder`,`h264enc`),ae=V(`rate_control_mode`,`cbr`),He=z(`useCssScaling`,!1),We=V(`scaling_dpi`,null)===null?mr():Kt(`scaling_dpi`,96),vt=z(`enable_binary_clipboard`,vt),te=z(`clipboard_in_enabled`,te),v=z(`clipboard_out_enabled`,v),ne=z(`clipboard_seamless`,ne),un=z(`keyboard_shortcuts`,un),W=ea({automatic:z(`print_auto`,!0)}),t=Kt(`video_crf`,t),ft=z(`antiAliasingEnabled`,!0),mt=z(`trackpadMode`,!1),ht=z(`use_browser_cursors`,!0),gt=z(`raw_pointer_motion`,Cn.rawPointerMotion),nn=qt(`trackpad_speed`,1),rn=z(`gamepad_rumble`,!0),L=z(`force_aligned_resolution`,!1),R||(window.addEventListener(`message`,Fr),window.addEventListener(`requestFileUpload`,Br),l.addEventListener(`dragover`,Hr),l.addEventListener(`drop`,Ur)),document.addEventListener(`visibilitychange`,Dn);let pe=Ot.startsWith(`#display2`)?`display2`:`primary`,S=`right`;if(pe===`display2`){let e=Ot.match(/^#display2-(right|left|up|down)/);e&&(S=e[1])}It=null;var C=Pe()+`/`,w=location.protocol==`http:`?`ws://`:`wss://`,be=new URL(w+window.location.host+C+`api/`+e+`/signaling/`),Se=hr()||void 0;oe=!1;let Ce=null;var j=new pt(be,dt,I,kt,Se,pe,S);j.capabilities=async()=>{let e=[];for(let t of[`h264`,`h265`,`vp9`])await Gn(t)&&e.push(t);return e},j.pageSize=()=>{if(R||window.manualResolution||Ft===`display2`||!P)return null;let e=P.getWindowResolution(),[t,n]=Sr(e[0],e[1]);return[t,n]},j.tenBitCapabilities=async()=>{let e=[];for(let t of[`h264`,`h265`,`vp9`,`av1`])for(let n of[!1,!0])(!n||a(t))&&await Xn(t,n)&&e.push(Me(t,n));return e},j.onfatalretry=async()=>{let e=new URL(be.href);e.protocol=location.protocol===`http:`?`http:`:`https:`;let t=await Ie(e.href,gr());if(!t){j.retry();return}let n=null;try{n=sessionStorage.getItem(`selkies_mode_flip`)}catch{}if(!n&&t.status===409){try{sessionStorage.setItem(`selkies_mode_flip`,`1`)}catch{}H(`stream_mode`,`websockets`),console.warn(`[signaling] Server is serving WebSockets (endpoint 409); switching stored mode.`)}location.reload()},A=new lt(j,x,1),bn=!1,Q=A,P=new Cn(l,e=>{R&&kt&&!jt||A.sendDataChannelMessage(e)},R,ut,He),P.displayId=pe,P.setFingerScroll(Rt),P.sendMotion=e=>{R&&kt&&!jt||A.sendMotionMessage(e)},P.motionBacklog=()=>A.motionBufferedAmount(),P.setShortcutsEnabled(un),P.setDisplayLayouts(It,pe),P.ongamepadconnected=e=>{Pr()&&(y.gamepadState=`connected`,y.gamepadName=e,A._setStatus(`Gamepad connected: `+e))},P.ongamepaddisconnected=()=>{y.gamepadState=`disconnected`,y.gamepadName=`none`,A._setStatus(`Gamepad disconnected`)},R||(window.addEventListener(`focus`,ti),window.addEventListener(`blur`,ni),ei.wire()),P.attach(),P.getWindowResolution=()=>{let e=x&&x.parentElement;if(!e)return[window.innerWidth,window.innerHeight];let t=e.getBoundingClientRect();return[t.width,t.height]},window.webrtcInput=P,mt&&P.setTrackpadMode(!0),en(),tn(),sn(),ln(),U(),an(),window.postMessage({type:`trackpadModeUpdate`,enabled:mt},window.location.origin),window.postMessage({type:`clientRoleUpdate`,role:dt},window.location.origin),j.onstatus=e=>{m(h,Yt(`[signaling] `+e)),console.log(`[signaling] `+e)},j.onerror=e=>{m(h,Yt(`[signaling] [ERROR] `+e)),console.log(`[signaling ERROR] `+e)},j.ondisconnect=e=>{Ce!==null&&(clearTimeout(Ce),Ce=null),x.style.cursor=`auto`,Dt.reset(),_n(),P&&P.stopRumble(),window.__selkiesAuthProbe&&window.__selkiesAuthProbe(),e?(_=`connecting`,Ye.clear(),Xe=!1,Ke=!0,qe=!0,x.muted=!1,A.reset()):_=`disconnected`,Mn()},j.resumable=()=>!oe&&!window.__selkiesModeSwitching&&!!A.peerConnection&&A.peerConnection.connectionState===`connected`,j.onresumed=()=>{A.peerConnection.connectionState!==`connected`&&j.reconnect()},j.onshowalert=e=>{oe=!0,alert(`Disconnected: `+e+` Please try again.`)},A.onstatus=e=>{m(h,Yt(`[webrtc] `+e)),console.log(`[webrtc] `+e)},A.onerror=e=>{m(h,Yt(`[webrtc] [ERROR] `+e)),console.log(`[webrtc] [ERROR] `+e)},_e&&(j.ondebug=e=>{m(g,`[signaling] `+e)},A.ondebug=e=>{m(g,Yt(`[webrtc] `+e))}),A.onstreaminfo=e=>je.setInfo(e),A.onstreamstats=e=>je.serverSample(e),A.onconnection=e=>je.setConnection(e),A.onconnectionstatechange=e=>{if(k=e,k===`connected`){_=e,le=0,de=!0,fe&&(fe=!1,window.postMessage({type:`transportAdvice`,offer:null},window.location.origin));try{sessionStorage.removeItem(`selkies_mode_flip`)}catch{}Le(gr()).then(e=>{e!==null&&(se===null?se=e:e!==se&&location.reload())}),Ce!==null&&(clearTimeout(Ce),Ce=null),Te||Jr(),gn(),On(),En()}else(e===`failed`||e===`disconnected`)&&(P&&P.stopRumble(),e===`failed`&&!oe&&j.state===`connected`&&!window.__selkiesModeSwitching&&(le++,!fe&&le>=(de?2:1)&&(fe=!0,console.warn(`[webrtc] ${le} session(s) failed with signaling up; offering WebSockets.`),window.postMessage({type:`transportAdvice`,offer:`websockets`},window.location.origin))),!oe&&Ce===null&&(Ce=setTimeout(()=>{Ce=null;let e=A.peerConnection&&A.peerConnection.connectionState;e===`connected`||oe||typeof window<`u`&&window.__selkiesModeSwitching||j.state===`connected`&&(console.warn(`[webrtc] connection ${e}; reconnecting in place.`),j.reconnect())},e===`failed`?400:8e3)));Mn()},A.ondatachannelopen=()=>{console.log(`Data channel opened`),je.subscribe();try{bt.armLegacyWindow(5e3),A.sendDataChannelMessage(`cr`)}catch(e){console.warn(`Failed to send initial clipboard request (cr):`,e)}P&&P.resyncGamepads(),R?console.log(`Shared mode: skipping loading of last session settings and sending persisted settings to server`):(kr(),Wn().then(Qn).then(ur),Ve!==null&&clearInterval(Ve),Ve=setInterval(async()=>{b.connectionFrameRate===parseInt(String(b.connectionFrameRate),10)&&A.sendDataChannelMessage(`_f,${b.connectionFrameRate}`),b.connectionLatency===parseInt(String(b.connectionLatency),10)&&A.sendDataChannelMessage(`_l,${b.connectionLatency}`)},5e3))},P.onmenuhotkey=()=>{f=!f,window.postMessage({type:`toggleDashboard`},window.location.origin)},P.ongamepadhotkey=()=>{window.postMessage({type:`toggleTouchGamepad`},window.location.origin)},P.gamingMode=p,P.ongamingmode=e=>{p=e,window.postMessage({type:`gamingModeUpdate`,active:e},window.location.origin)},P.onnotice=(e,t)=>{window.postMessage({type:`fileUpload`,payload:{status:`warning`,fileName:e,message:t,code:e}},window.location.origin)},A.onplaystreamrequired=()=>{d=!0,Mn()},A.onclipboardcontent=e=>{if(!e.data)console.warn(`Received clipboard message with null data`);else if(e.data.reply_to===`cr`&&xt(),!R)switch(e.type){case`clipboard-msg`:Dt.single(e.data.mime_type||`text/plain`,e.data.content,St(),e.data.secret===!0);break;case`clipboard-msg-start`:Dt.begin(e.data.mime_type,e.data.total_size,St(),e.data.secret===!0);break;case`clipboard-msg-data`:Dt.push(e.data.content);break;case`clipboard-msg-end`:Dt.finish();break;default:console.warn(`Unknown clipboard cmd received`)}},A.oncursorchange=e=>{P.updateServerCursor(e)},A.ondisplayconfig=e=>{let t=e&&e.displays||[];It=e&&e.layouts||null,Lt=!!(e&&e.wayland),Rt=!!(e&&e.finger_scroll),P&&P.setFingerScroll&&P.setFingerScroll(Rt),P&&P.setDisplayLayouts&&P.setDisplayLayouts(It,pe),Ut();let n=t.some(e=>e!==`primary`);_t!==n&&(console.log(`Secondary display connection status changed to: ${n}`),_t=n,en())},A.onccrate=e=>Ue(Ft,e),A.onprintdocument=e=>{W&&!dr().startsWith(`#display2`)&&W.announce(e.name,e.size_bytes)},A.onsystemaction=e=>{if(e.startsWith(`rumble,`)){let[t,n,r,i]=e.split(`,`).slice(1).map(Number);P&&P.rumble(t,n,r,i)}else if(e.startsWith(`pointer,`))P&&P.onPointerEcho(e);else if(e.startsWith(`caret,`))P&&P.onCaret(e);else if(e.startsWith(`video_declined,`)){let t=e.slice(15).split(`/`).pop().toLowerCase();jn=!0,console.error(`This session streams ${t}, which this browser cannot decode.`),ye&&(ye.textContent=`Error: This session streams ${xe(t)} video, which this browser cannot decode.`,ye.classList.remove(`hidden`))}else if(A._setStatus(`Executing system action: `+e),e===`reload`)setTimeout(()=>{j.disconnect()},700);else if(e.startsWith(`mk_access,`)){let t=e.slice(10)===`1`;jt=t,kn({input:t}),P&&(t?P.isInputAttached()||(console.log(`Collab access granted: attaching input context.`),P.attach_context()):(console.log(`Collab access revoked: detaching input context.`),P.detach_context()))}else if(e.startsWith(`command_error,`)&&!R)window.postMessage({type:`fileUpload`,payload:{status:`warning`,fileName:`command`,message:e.slice(14),code:`commandFailed`}},window.location.origin);else if(e.startsWith(`apps_`)&&!R)ra(e);else if(e.startsWith(`auth_success,`)||e.startsWith(`role_update,`)){let t=e.slice(e.indexOf(`,`)+1),n;try{let e=JSON.parse(t);if(!Zt(e))throw Error(`not a role verdict: ${t}`);n=e}catch(e){console.error(`Failed to parse role verdict:`,e);return}let r=e.startsWith(`role_update,`),i=I;dt=n.role===st?st:F,I=n.slot===null||n.slot===void 0?null:n.slot,ut=$t(I),console.log(`Server role verdict: role=${dt}, slot=${I}`),At&&kn({pad:Qt(I)!==null}),P&&(P.updateControllerSlot(I),dt===F&&P.setSharedMode(!0),r&&P.gamepadManager&&(i!==null&&I===null?P.gamepadManager.disable():i===null&&I!==null&&at&&P.gamepadManager.enable())),window.postMessage({type:`clientRoleUpdate`,role:dt},window.location.origin)}else if(e.startsWith(`capture_demand,`)&&!R){let[t,n]=e.slice(15).split(`,`);t===`webcam`&&!Ye.has(`webcam`)?n===`1`?rt||Mr(!0):Nr():t===`microphone`&&!Ye.has(`microphone`)&&A&&typeof A.setMicrophone==`function`&&(n===`1`?nt||jr(!0,!0):jr(!1))}else if(e.startsWith(`resolution,`)){let t=e.slice(11).split(`x`),n=parseInt(t[0],10),r=parseInt(t[1],10);n>0&&r>0&&window.manualResolution&&(D!==n||O!==r)&&(D=n,O=r,Jt(`manual_width`,n),Jt(`manual_height`,r),fr(D,O,T))}else A._setStatus(`Server sent acknowledgment for `+e)},A.onlatencymeasurement=e=>{he=e*2};let M=e=>{if(R||pe!==`primary`)return;let t=t=>e&&e[t]||null,n=(e,n)=>{let r=t(e);return r&&typeof r.value==`boolean`?r.value:n},r=e=>{let n=t(e);return!!(n&&n.value===!1&&n.locked)},i=e=>!Ye.has(e),a=!1;i(`video`)&&!n(`video_on_start`,!0)&&Ke&&(Ke=!1,window.postMessage({type:`pipelineStatusUpdate`,video:!1},window.location.origin),a=!0);let o=n(`audio_enabled`,!0)===!1;i(`audio`)&&!n(`audio_on_start`,!0)&&!o&&qe&&(qe=!1,x&&(x.muted=!0),window.postMessage({type:`pipelineStatusUpdate`,audio:!1},window.location.origin),a=!0),i(`microphone`)&&!n(`microphone_on_demand`,!1)&&n(`microphone_on_start`,!1)&&!r(`microphone_enabled`)&&!Qe&&A&&typeof A.setMicrophone==`function`&&jr(!0),i(`webcam`)&&!n(`webcam_on_demand`,!1)&&n(`webcam_on_start`,!1)&&!r(`webcam_enabled`)&&Mr();let s=window.localStorage.getItem(Gt(`isGamepadEnabled`))!==null;if(i(`gamepad`)&&!s){let e=n(`gamepad_on_start`,!0);at!==e&&(at=e,Pr(),a=!0)}a&&Ar()};A.ondisplaysettings=e=>Lr(e&&e.settings||{}),A.ondisplayowner=()=>Or(),A.onpagevisibility=()=>{bn=!0,xn()},A.onserversettings=e=>{if(e.settings===void 0||e.settings===null){console.warn(`Received invalid server settings paylod`);return}console.log(`Received server settings payload:`,e.settings),Nt=e.settings;let r=Hn(e.settings);Number.isFinite(window.video_crf)&&(t=Math.round(window.video_crf)),Number.isFinite(window.video_bitrate)&&(n=Math.round(window.video_bitrate));let i=e.settings.framerate;s=i&&i.min!==void 0?{min:i.min,max:i.max}:null,sr();let a=e.settings&&e.settings.video_fullcolor;Kn=!!(a&&a.locked),a&&qn();let o=e.settings&&e.settings.video_10bit;$n=!!(o&&o.locked),o&&nr();let c=e.settings&&e.settings.webcam_encoder,l=c?ce(c.value):void 0;if(c&&l!==void 0&&Ii.includes(l)){let e=V(`webcam_encoder`,l);it=c.locked||!Ii.includes(e)?l:e,A&&$e&&A.setWebcamCodec(it).catch(()=>{})}let u=e.settings&&e.settings.command_enabled;qa=u&&typeof u.value==`boolean`?u.value:!0,Xe||(Xe=!0,M(e.settings));let d=e.settings&&e.settings.enable_resize;d&&typeof d.value==`boolean`&&(window.enable_resize=d.value);let f=e.settings&&e.settings.clipboard_in_enabled;f&&typeof f.value==`boolean`&&(te=f.value);let p=e.settings&&e.settings.clipboard_out_enabled;p&&typeof p.value==`boolean`&&(v=p.value);let m=e.settings&&e.settings.enable_binary_clipboard;m&&typeof m.value==`boolean`&&(vt=m.locked?m.value:z(`enable_binary_clipboard`,m.value));let h=fn(e.settings);h!==gt&&(gt=h,tn());let g=pn(e.settings);g!==on&&(on=g,sn());let _=mn(e.settings);_!==cn&&(cn=_,ln());let ee=hn(e.settings);if(ee!==He&&window.postMessage({type:`setUseCssScaling`,value:ee},window.location.origin),$r(),Ze(e.settings),window.postMessage({type:`serverSettings`,payload:e.settings},window.location.origin),Object.keys(r).length>0&&(console.log(`Client settings were sanitized by server rules. Sending updates back to server:`,r),Ir(r,!0)),e.settings.manual_resolution&&e.settings.manual_resolution.value===!0){console.log(`Server settings payload confirms manual mode. Switching to manual resize handlers.`);let t=e.settings.manual_width?parseInt(String(e.settings.manual_width.value),10):0,n=e.settings.manual_height?parseInt(String(e.settings.manual_height.value),10):0;t>0&&n>0?(console.log(`Applying server-enforced manual resolution: ${t}x${n}`),window.manualResolution=!0,D=t,O=n,fr(D,O,T),yr(`server resolution`)&&vr()):console.warn(`Server dictated manual mode but did not provide valid dimensions.`),Tr()}else{if(R){console.log(`Shared mode detected, skipping auto resize enablement.`);return}console.log(`Server settings payload confirms auto mode. Switching to auto resize handlers.`),wr()}e.settings.enable_webrtc_statistics&&e.settings.enable_webrtc_statistics.value===!0&&(we=!0)},window.isSecureContext&&navigator.clipboard&&(ee=`enabled`);let Ee=e=>{A.forceTurn=ve,re=P.getWindowResolution(),j.currRes=re,T===!1&&(A.element.style.width=re[0]+`px`,A.element.style.height=re[1]+`px`),e.iceServers&&e.iceServers.length>1?m(g,Yt(`using TURN servers: `+[e.iceServers[1].urls].flat().join(`, `))):m(g,Yt(`no TURN servers found.`)),A.rtcPeerConfig=e,A.connect()};fetch(Pe()+`/api/turn`,{headers:gr()}).then(function(e){if(!e.ok)throw Error(`Status: ${e.status}`);return e.json().then(e=>{if(!tt(e))throw Error(`the TURN service answered with no peer configuration`);return e})}).then(e=>{Ee(e)}).catch(e=>{m(g,Yt(`TURN config unavailable (${e}); connecting without TURN.`)),console.warn(`Failed to fetch TURN server details (${e}); continuing without TURN.`),Ee({iceServers:[]})})},cleanup(){window.manualResolution=!1,window.fps=0,Nr(),window.removeEventListener(`message`,Fr),window.removeEventListener(`resize`,Er),window.removeEventListener(`requestFileUpload`,Br),window.removeEventListener(`focus`,ti),window.removeEventListener(`blur`,ni),document.removeEventListener(`visibilitychange`,Dn),_n(),C=null,ei.unwire();try{yt.terminate()}catch(e){if(pe(e)===`AbortError`)return;console.error(e)}yt=null,e=null,n=8e3,r=60,c&&c.stop(),c=s=l=null,u=128e3,d=!1,f=!1,h=[],g=[],_=`connecting`,ee=`disabled`,re=[],ie=``,y={gamepadState:`disconnected`,gamepadName:`none`},b={connectionStatType:`unknown`,connectionLatency:0,connectionVideoLatency:0,connectionAudioLatency:0,connectionAudioCodecName:`NA`,connectionAudioBitrate:0,connectionPacketsReceived:0,connectionPacketsLost:0,connectionBytesReceived:0,connectionBytesSent:0,connectionCodec:`unknown`,connectionVideoDecoder:`unknown`,connectionResolution:``,connectionFrameRate:0,connectionVideoBitrate:0,connectionAvailableBandwidth:0},he=0,ge=!1,T=!1,_e=!1,ve=!1,E=null,ye=null,be=null,Se=500,Ce=!1,D=0,O=0,at=!0,Ye.clear(),Xe=!1,k=``,Te=!1,je.disconnected(),j=null,Be=null,Fe!==null&&(clearTimeout(Fe),Fe=null),Ve!==null&&(clearInterval(Ve),Ve=null),Tn(),A=null,Q=null,P=null,He=!1,ct=null,ut=0,we=!1,vt=!0,qa=!0,Dt.reset()}}}var Ya=`/*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
/**
* What the video wire says about its codec, and the WebCodecs codec string a
* stream's own key frame declares.
*
* A \`0x04\` frame's type byte carries the frame kind in its low nibble (\`1\` = a
* decode entry point) and the codec id in its high nibble. The codec string a
* \`VideoDecoder\` is configured with is read from the key frame's parameter sets
* wherever the codec has them (the H.264 SPS, the H.265 SPS, the AV1 sequence
* header), so it always matches the bitstream; VP8 has one string, and VP9's
* level, which its bitstream never carries, is derived from the geometry.
*
* Every function here is also injected into the video worker by \`toString()\`,
* so they reference nothing but each other and stay free of module state.
* @module
*/
/** Codec names by wire id. */
export const WIRE_CODECS = {
	1: "h264",
	2: "vp8",
	3: "vp9",
	4: "av1",
	5: "h265"
};
/** Encoder wire values and the codec each streams. */
export const ENCODER_CODECS = {
	jpeg: "jpeg",
	h264enc: "h264",
	h265enc: "h265",
	vp8enc: "vp8",
	vp9enc: "vp9",
	av1enc: "av1"
};
/**
* @param typeByte The second byte of a video frame's wire header.
* @returns The codec name; an id no codec has reads as H.264.
*/
export const wireCodecName = (typeByte) => WIRE_CODECS[typeByte >> 4] || "h264";
/**
* @param typeByte The second byte of a video frame's wire header.
* @returns Whether the frame is a decode entry point.
*/
export const wireFrameIsKey = (typeByte) => (typeByte & 15) === 1;
/**
* @param encoder An encoder wire value.
* @returns The codec it streams; an unknown encoder reads as H.264.
*/
export const codecOfEncoder = (encoder) => ENCODER_CODECS[encoder] || "h264";
/**
* @param codec A codec name.
* @returns Whether the codec can carry 4:4:4 chroma.
*/
export const codecCarriesFullColor = (codec) => codec === "h264" || codec === "h265" || codec === "vp9";
/**
* Whether a codec has a 10-bit profile the server's encoders emit (H.264 High 10
* and High 4:4:4 Predictive, H.265 Main 10 and Main 4:4:4 10, VP9 profiles 2
* and 3, AV1).
* @param codec The codec name.
* @returns
*/
export const codecCarriesTenBit = (codec) => codec === "h264" || codec === "h265" || codec === "vp9" || codec === "av1";
/**
* The NAL units of an Annex-B buffer, each without its start code.
* @param bytes
* @returns
*/
export const annexbNals = (bytes) => {
	const nals = [];
	const n = bytes.length;
	let start = -1;
	for (let i = 0; i + 2 < n; i++) {
		if (bytes[i] === 0 && bytes[i + 1] === 0 && bytes[i + 2] === 1) {
			if (start >= 0) {
				let end = i;
				while (end > start && bytes[end - 1] === 0) end--;
				if (end > start) nals.push(bytes.subarray(start, end));
			}
			start = i + 3;
			i += 2;
		}
	}
	if (start >= 0 && start < n) nals.push(bytes.subarray(start, n));
	return nals;
};
/**
* A bit reader over an RBSP: \`bytes\` from \`offset\` with emulation prevention
* bytes removed, \`limit\` bytes at most; \`raw\` reads them as they stand, for
* AV1, which has none.
* @param bytes
* @param offset
* @param limit
* @param raw
* @returns
*/
export const rbspReader = (bytes, offset, limit, raw = false) => {
	const data = [];
	let zeros = 0;
	for (let i = offset; i < bytes.length && data.length < limit; i++) {
		const b = bytes[i];
		if (!raw && zeros >= 2 && b === 3) {
			zeros = 0;
			continue;
		}
		zeros = b === 0 ? zeros + 1 : 0;
		data.push(b);
	}
	let pos = 0;
	const u = (n) => {
		let v = 0;
		for (let i = 0; i < n; i++) {
			const byte = data[pos >> 3];
			const bit = byte === undefined ? 0 : byte >> 7 - (pos & 7) & 1;
			v = v * 2 + bit;
			pos++;
		}
		return v;
	};
	return {
		u,
		skip: (n) => {
			pos += n;
		}
	};
};
/**
* \`avc1.PPCCLL\` from the first SPS of an H.264 Annex-B key frame.
* @param bytes
* @returns \`null\` when no SPS is found.
*/
export const parseAvcCodecFromAnnexB = (bytes) => {
	if (!bytes || bytes.length < 5) return null;
	const hex2 = (n) => n.toString(16).toUpperCase().padStart(2, "0");
	for (const nal of annexbNals(bytes)) {
		if ((nal[0] & 128) === 0 && (nal[0] & 31) === 7) {
			if (nal.length < 4) return null;
			return \`avc1.\${hex2(nal[1])}\${hex2(nal[2])}\${hex2(nal[3])}\`;
		}
	}
	return null;
};
/**
* \`hev1.P.C.TL.CC\` from the first SPS of an H.265 Annex-B key frame: the
* general profile, its compatibility flags as the reversed-bit hexadecimal the
* codecs registration specifies, the tier and level, and the constraint bytes
* with trailing zero bytes dropped.
* @param bytes
* @returns \`null\` when no SPS is found.
*/
export const parseHevcCodecFromAnnexB = (bytes) => {
	if (!bytes || bytes.length < 5) return null;
	for (const nal of annexbNals(bytes)) {
		if ((nal[0] >> 1 & 63) !== 33 || nal.length < 16) continue;
		const r = rbspReader(nal, 2, 32);
		r.skip(4 + 3 + 1);
		const profileSpace = r.u(2);
		const tier = r.u(1);
		const profile = r.u(5);
		let compat = 0;
		for (let j = 0; j < 32; j++) compat |= r.u(1) << j;
		const constraints = [];
		for (let j = 0; j < 6; j++) constraints.push(r.u(8));
		const level = r.u(8);
		while (constraints.length > 1 && constraints[constraints.length - 1] === 0) constraints.pop();
		const space = [
			"",
			"A",
			"B",
			"C"
		][profileSpace];
		const flags = (compat >>> 0).toString(16).toUpperCase();
		const bytesHex = constraints.map((b) => b.toString(16).toUpperCase()).join(".");
		return \`hev1.\${space}\${profile}.\${flags}.\${tier ? "H" : "L"}\${level}.\${bytesHex}\`;
	}
	return null;
};
/**
* \`av01.P.LLT.DD\` from the sequence header of an AV1 temporal unit: the profile,
* the first operating point's level and tier, and the bit depth its color
* configuration declares. Every operating point is read past, and the header
* as it stands, since AV1 has no emulation prevention.
* @param bytes
* @returns \`null\` when no sequence header is found.
*/
export const parseAv1CodecFromObus = (bytes) => {
	if (!bytes || bytes.length < 2) return null;
	let pos = 0;
	while (pos < bytes.length) {
		const header = bytes[pos];
		const obuType = header >> 3 & 15;
		const hasExtension = (header & 4) !== 0;
		const hasSize = (header & 2) !== 0;
		let i = pos + 1 + (hasExtension ? 1 : 0);
		let size = bytes.length - i;
		if (hasSize) {
			size = 0;
			let shift = 0;
			for (;;) {
				if (i >= bytes.length || shift > 28) return null;
				const b = bytes[i++];
				size += (b & 127) * 2 ** shift;
				if ((b & 128) === 0) break;
				shift += 7;
			}
		}
		if (obuType === 1) {
			const r = rbspReader(bytes, i, size, true);
			const profile = r.u(3);
			r.skip(1);
			const reduced = r.u(1);
			let level;
			let tier = 0;
			if (reduced) {
				level = r.u(5);
			} else {
				const timingInfo = r.u(1);
				let decoderModel = 0;
				let bufferDelayBits = 0;
				if (timingInfo) {
					r.skip(64);
					if (r.u(1)) {
						let leading = 0;
						while (r.u(1) === 0 && leading < 32) leading++;
						r.skip(leading);
					}
					decoderModel = r.u(1);
					if (decoderModel) {
						bufferDelayBits = r.u(5) + 1;
						r.skip(32 + 5 + 5);
					}
				}
				const displayDelay = r.u(1);
				const points = r.u(5) + 1;
				for (let op = 0; op < points; op++) {
					r.skip(12);
					const opLevel = r.u(5);
					const opTier = opLevel > 7 ? r.u(1) : 0;
					if (op === 0) {
						level = opLevel;
						tier = opTier;
					}
					if (decoderModel && r.u(1)) r.skip(bufferDelayBits * 2 + 1);
					if (displayDelay && r.u(1)) r.skip(4);
				}
			}
			const widthBits = r.u(4) + 1;
			const heightBits = r.u(4) + 1;
			r.skip(widthBits + heightBits);
			if (!reduced) {
				if (r.u(1)) r.skip(4 + 3);
				r.skip(3 + 4);
				const orderHint = r.u(1);
				if (orderHint) r.skip(2);
				const screenContent = r.u(1) ? 2 : r.u(1);
				if (screenContent > 0 && !r.u(1)) r.skip(1);
				if (orderHint) r.skip(3);
			} else {
				r.skip(3);
			}
			r.skip(3);
			const depth = r.u(1) ? profile === 2 && r.u(1) ? 12 : 10 : 8;
			return \`av01.\${profile}.\${String(level).padStart(2, "0")}\${tier ? "H" : "M"}.\${String(depth).padStart(2, "0")}\`;
		}
		pos = i + size;
	}
	return null;
};
/**
* The VP9 profile a frame's uncompressed header declares.
* @param bytes
* @returns
*/
export const parseVp9Profile = (bytes) => {
	if (!bytes || bytes.length < 1) return 0;
	const b = bytes[0];
	return b >> 5 & 1 | (b >> 4 & 1) << 1;
};
/**
* The bit depth a VP9 key frame's uncompressed header declares: 8 for profiles 0
* and 1, 10 or 12 by the flag that follows the sync code for profiles 2 and 3.
* @param bytes
* @returns
*/
export const parseVp9BitDepth = (bytes) => {
	const profile = parseVp9Profile(bytes);
	if (profile < 2 || !bytes || bytes.length < 5) return 8;
	const r = rbspReader(bytes, 0, 8);
	r.skip(profile === 3 ? 5 : 4);
	if (r.u(1) || r.u(1)) return 10;
	r.skip(2 + 24);
	return r.u(1) ? 12 : 10;
};
/**
* The lowest VP9 level whose luma sample rate and picture size admit a stream,
* as the two digits of the codec string.
* @param width
* @param height
* @param fps
* @returns
*/
export const vp9Level = (width, height, fps) => {
	const size = width * height;
	const rate = size * (fps > 0 ? fps : 60);
	const levels = [
		[
			"10",
			829440,
			36864
		],
		[
			"11",
			2764800,
			73728
		],
		[
			"20",
			4608e3,
			122880
		],
		[
			"21",
			9216e3,
			245760
		],
		[
			"30",
			20736e3,
			552960
		],
		[
			"31",
			36864e3,
			983040
		],
		[
			"40",
			83558400,
			2228224
		],
		[
			"41",
			160432128,
			2228224
		],
		[
			"50",
			311951360,
			8912896
		],
		[
			"51",
			588251136,
			8912896
		],
		[
			"52",
			1176502272,
			8912896
		],
		[
			"60",
			1176502272,
			35651584
		],
		[
			"61",
			2353004544,
			35651584
		],
		[
			"62",
			4706009088,
			35651584
		]
	];
	for (const [level, maxRate, maxSize] of levels) {
		if (rate <= maxRate && size <= maxSize) return level;
	}
	return "62";
};
/**
* The lowest AV1 level admitting a stream, as \`seq_level_idx\`; used only when a
* key frame's sequence header is unreadable. MaxPicSize is its own Annex A limit,
* far below the product of the axis maxima, since no level admits a picture that
* is both its widest and its tallest.
* @param width
* @param height
* @param fps
* @returns
*/
export const av1LevelIdx = (width, height, fps) => {
	const size = width * height;
	const rate = size * (fps > 0 ? fps : 60);
	const levels = [
		[
			8,
			2359296,
			6144,
			3456,
			70778880
		],
		[
			9,
			2359296,
			6144,
			3456,
			141557760
		],
		[
			12,
			8912896,
			8192,
			4352,
			267386880
		],
		[
			13,
			8912896,
			8192,
			4352,
			534773760
		],
		[
			14,
			8912896,
			8192,
			4352,
			1069547520
		],
		[
			15,
			8912896,
			8192,
			4352,
			1069547520
		],
		[
			16,
			35651584,
			16384,
			8704,
			1069547520
		],
		[
			17,
			35651584,
			16384,
			8704,
			2139095040
		],
		[
			18,
			35651584,
			16384,
			8704,
			4278190080
		],
		[
			19,
			35651584,
			16384,
			8704,
			4278190080
		]
	];
	for (const [idx, maxSize, maxW, maxH, maxRate] of levels) {
		if (size <= maxSize && width <= maxW && height <= maxH && rate <= maxRate) return idx;
	}
	return 19;
};
/**
* Pre-stream guess of the H.264 codec string. Decoder creation re-derives the
* exact codec from the first key frame's SPS, and outside Chromium only a
* conservative baseline is guessed because Safari rejects a stream whose real
* profile or level exceeds the configured one.
* @param width
* @param height
* @param is444 Whether the stream is 4:4:4 full-color.
* @param fps
* @param chromium Whether the engine takes a High profile guess.
* @returns
*/
/**
* The \`level_idc\`, as a two-hex-digit string, an H.264 stream of this geometry declares, floored
* across the common frame rates like the encoder's own ladder so a rate change moves nothing.
* Mirrors \`h264_level\` in pixelflux \`codec.rs\`.
* @param width
* @param height
* @param fps
* @returns
*/
export const h264LevelIdc = (width, height, fps) => {
	const mbs = Math.ceil(width / 16) * Math.ceil(height / 16);
	const mbps = mbs * Math.max(fps > 0 ? fps : 60, 60);
	const levels = [
		[
			41,
			8192,
			245760
		],
		[
			42,
			8704,
			522240
		],
		[
			50,
			22080,
			589824
		],
		[
			51,
			36864,
			983040
		],
		[
			52,
			36864,
			2073600
		],
		[
			60,
			139264,
			4177920
		],
		[
			61,
			139264,
			8355840
		],
		[
			62,
			139264,
			16711680
		]
	];
	for (const [idc, maxFs, maxMbps] of levels) {
		if (mbs <= maxFs && mbps <= maxMbps) return idc.toString(16).toUpperCase().padStart(2, "0");
	}
	return "3E";
};
/**
* @param width
* @param height
* @param is444 Whether the stream is 4:4:4 full-color.
* @param fps
* @param chromium Whether the engine takes a High profile guess.
* @returns
*/
export const guessAvcCodec = (width, height, is444, fps, chromium) => {
	if (!chromium) return "avc1.42E01E";
	const profile = is444 ? "F400" : "6400";
	return \`avc1.\${profile}\${h264LevelIdc(width, height, fps)}\`;
};
/**
* The WebCodecs codec string of a stream, from its key frame where the codec
* declares it and from the geometry otherwise.
* @param codec The wire codec name.
* @param keyframe The key frame's payload, or \`null\` for a delta.
* @param width
* @param height
* @param fps
* @param is444
* @param chromium
* @returns
*/
export const codecStringFor = (codec, keyframe, width, height, fps, is444, chromium) => {
	switch (codec) {
		case "h265": return keyframe && parseHevcCodecFromAnnexB(keyframe) || (is444 ? "hev1.4.10.L153.9E.8" : "hev1.1.6.L153.B0");
		case "vp8": return "vp8";
		case "vp9": return \`vp09.0\${keyframe ? parseVp9Profile(keyframe) : 0}.\${vp9Level(width, height, fps)}.\${String(keyframe ? parseVp9BitDepth(keyframe) : 8).padStart(2, "0")}\`;
		case "av1": return keyframe && parseAv1CodecFromObus(keyframe) || \`av01.0.\${String(av1LevelIdx(width, height, fps)).padStart(2, "0")}M.08\`;
		default: return keyframe && parseAvcCodecFromAnnexB(keyframe) || guessAvcCodec(width, height, is444, fps, chromium);
	}
};
/**
* The color space a decoder is told to assume, which is every session's: no
* engine reads it out of an H.264 bitstream. Chromium and Firefox both report
* \`bt709\` at limited range for a stream whose VUI says otherwise, so a full
* range session rendered without this hint is wrong by up to eight levels a
* channel, and both honor the hint exactly. VP8 is held to BT.601 whatever the
* session converted with, the one value its bitstream can name, because Firefox
* reads that bit and ignores this; VP9 is told BT.709 because Chromium's
* decoder does not read the matrix from the frame header.
* @param codec The wire codec name or WebCodecs codec string.
* @param fullRange Whether the session converted at full range.
* @returns
*/
export const decoderColorSpace = (codec, fullRange = false) => {
	const vp8 = codec === "vp8";
	const matrix = vp8 ? "smpte170m" : "bt709";
	return {
		primaries: "bt709",
		transfer: "bt709",
		matrix,
		fullRange: !vp8 && !!fullRange
	};
};
/**
* Representative decoder configurations, one per codec at the profile and
* level the encoders emit for a 720p stream, for asking an engine what it can
* decode before any stream exists.
*/
/**
* A 16x16 Baseline key frame in Annex B form, for asking a decoder whether it
* takes H.264 without an \`avcC\` description.
*/
export const H264_ANNEXB_SAMPLE = "AAAAAWdCwArd7ARAAAADAEAAAA8DxIngAAAAAWjOD8gAAAABZYiEOiYoDg==";
/**
* The \`avcC\` record of an Annex B key frame's SPS and PPS, for a decoder that
* takes H.264 only with a description; null when either is missing.
* @param bytes
* @returns
*/
export const avcDescription = (bytes) => {
	let sps = null;
	let pps = null;
	for (const nal of annexbNals(bytes)) {
		const type = nal[0] & 31;
		if (type === 7 && !sps) sps = nal;
		else if (type === 8 && !pps) pps = nal;
	}
	if (!sps || !pps) return null;
	const out = new Uint8Array(11 + sps.length + pps.length);
	out.set([
		1,
		sps[1],
		sps[2],
		sps[3],
		255,
		225,
		sps.length >> 8,
		sps.length & 255
	], 0);
	out.set(sps, 8);
	out.set([
		1,
		pps.length >> 8,
		pps.length & 255
	], 8 + sps.length);
	out.set(pps, 11 + sps.length);
	return out;
};
/**
* An Annex B access unit as length-prefixed NAL units, the framing an \`avcC\`
* description implies, without its parameter sets and delimiters.
* @param bytes
* @returns
*/
export const annexbToAvcc = (bytes) => {
	const nals = annexbNals(bytes).filter((nal) => {
		const type = nal[0] & 31;
		return type !== 7 && type !== 8 && type !== 9;
	});
	let size = 0;
	for (const nal of nals) size += 4 + nal.length;
	const out = new Uint8Array(size);
	let pos = 0;
	for (const nal of nals) {
		out[pos] = nal.length >>> 24;
		out[pos + 1] = nal.length >>> 16 & 255;
		out[pos + 2] = nal.length >>> 8 & 255;
		out[pos + 3] = nal.length & 255;
		out.set(nal, pos + 4);
		pos += 4 + nal.length;
	}
	return out;
};
/**
* @param a
* @param b
* @returns Whether both are absent or byte-for-byte equal.
*/
export const sameBytes = (a, b) => {
	if (!a || !b) return !a && !b;
	if (a.length !== b.length) return false;
	for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
	return true;
};
export const PROBE_CODEC_STRINGS = {
	h264: "avc1.42E01E",
	h265: "hev1.1.6.L93.B0",
	vp8: "vp8",
	vp9: "vp09.00.31.08",
	av1: "av01.0.05M.08"
};
/**
* One 10-bit key frame of each format, 320x240 of flat gray, for asking a
* decoder for a picture rather than for its word: a codec name is its 4:2:0,
* the name with \`444\` after it its 4:4:4. An engine can accept a 10-bit
* configuration and then fail the frame, which only decoding one shows.
*/
export const TEN_BIT_SAMPLES = {
	h264: "AAAAAWduAA2mzZQUH7ARAAADAAEAAAMAPA8UKZYAAAABaOvjyyLAAAABZYiEADf//vbw/gNCUJcRzeidMx+/Fbi6NDe9zgACrU8Qb7gsE2lPYBBAAAGfEd0SuCykEBAvSus=",
	h264444: "AAAAAWf0AA2Q2bKCg/YCIAAAAwAgAAAHgeKFMsAAAAABaOvjxEhEAAABZYiEADf//vaH+A0Lun/9P+C6zp85f52wAAq0QAbCNhAp8AAAAwAAAwAAAwACNw==",
	h265: "AAAAAUABDAH//wIgAAADAJAAAAMAAAMAPJWYCQAAAAFCAQECIAAAAwCQAAADAAADADygCggPE2WVmkkyvAWgIAAAAwAgAAADA8EAAAABRAHBcrQiQAAAASgBrwhg+Snjmyr/oamsIyBbC7MwAAADAAADAAADAAADAAADAPSA",
	h265444: "AAAAAUABDAH//wQIAAADAJwIAAADAAA8lZgJAAAAAUIBAQQIAAADAJwIAAADAAA8kAFBAeJssrNJJleAtAQAAAMABAAAAwB4IAAAAAFEAcFyhgxCJAAAASgBrwhg+Snjmyr/oamsIyBbC7MwAAADAAADAAADAAADAAADAPSA",
	vp9: "kkmDQgAJ+Ad7ABwSDgxJAAAYYAAAZzaRO7i1N12+muU5wAA=",
	vp9444: "sSTBoQAAn4B3sAHBIODEkAABgGAAAGc2kOnpLRNlZkoaQGA=",
	av1: "EgAKCwAAAAQ8/7xq+cBAMhcQAJEAhBAggIAAAgF1u6aQC9g5Dyf14A=="
};
/** The 4:4:4 configurations, at the profiles the encoders emit (VP9 profile 1). */
export const PROBE_FULLCOLOR_STRINGS = {
	h264: "avc1.F4001E",
	h265: "hev1.4.10.L93.9E.8",
	vp9: "vp09.01.10.08.03"
};
`,Xa=`/*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
/**
* What a decoder should do with each frame that arrives, so a decoder that
* falls behind costs the stream as little as possible.
*
* A decoder given more than it can decode has to let something go, and what it
* lets go breaks the frames that predict from it. Where the encoder says what
* each frame predicts from, the cheapest repair is to drop the frame, tell the
* server which one went, and hold back only what predicts from it: the encoder
* predicts past it and decoding resumes on its next frame, no key frame on the
* wire. Where the encoder says nothing -- a codec whose session does not track
* its references -- the only repair is a key frame, so the gate asks for one
* instead. A run of drops that the encoder
* never predicts past is the same case and ends in that request too. A key
* frame that finds the decoder behind is decoded in place of everything queued
* ahead of it, all of which predicts from before it and would only be shown
* late: without that, a decoder slower than the stream falls further behind at
* every key frame, since each one starts the hold over while the backlog stays.
*
* @module
*/
/** Frames of decode backlog that count as falling behind. */
export const OVERLOAD_QUEUE = 6;
/** How long that backlog must stand before a frame is let go, in ms. */
export const OVERLOAD_HOLD_MS = 250;
/** How long frames may go undecodable before a key frame is asked for, in ms. */
export const LOST_RECOVERY_MS = 1e3;
/** How many dropped frame ids are remembered. A frame predicts from one of the
* last few its encoder produced, so nothing is lost by forgetting an older one. */
export const LOST_MEMORY = 64;
/** How far behind the frame being decided a remembered id is forgotten. Frame ids
* are 16-bit and recur every 65536 frames, which an infinite GOP outlasts; half
* the id space is far past any reference or frame in flight, and well short of
* the id coming round again. */
export const LOST_HORIZON = 32768;
export class DecodeGate {
	_now;
	_lost;
	_lostSince;
	_overloadSince;
	_haveKey;
	_needKey;
	constructor({ now = () => performance.now() } = {}) {
		this._now = now;
		this._lost = [];
		this._lostSince = 0;
		this._overloadSince = 0;
		this._haveKey = false;
		this._needKey = false;
	}
	/** The decoder was (re)built, so it needs a key frame before anything else. */
	configured() {
		this._haveKey = false;
		this._needKey = true;
		this._reset();
	}
	/** Nothing decoded so far is usable, so only a key frame is. */
	invalidated() {
		this._needKey = true;
	}
	_reset() {
		this._lost.length = 0;
		this._lostSince = 0;
		this._overloadSince = 0;
	}
	/**
	* Decides what to do with a frame.
	* @param key Whether the frame decodes on its own.
	* @param frameId The frame's own id.
	* @param reference The id of the frame it predicts from; its own id, or undefined, where the encoder does not say.
	* @param queueSize Frames the decoder has yet to decode.
	* @returns What to do with the frame.
	*/
	decide(key, frameId, reference, queueSize) {
		if (key) {
			this._haveKey = true;
			this._needKey = false;
			this._reset();
			return queueSize > OVERLOAD_QUEUE ? "flush" : "decode";
		}
		if (!this._haveKey || this._needKey) return "no_key";
		const tracked = reference !== undefined && reference !== frameId;
		const now = this._now();
		while (this._lost.length && (frameId - this._lost[0] & 65535) >= LOST_HORIZON) this._lost.shift();
		if (tracked && this._lost.includes(reference)) {
			this._remember(frameId);
			if (now - this._lostSince > LOST_RECOVERY_MS) {
				this._needKey = true;
				return "overload";
			}
			return "lost";
		}
		if (queueSize > OVERLOAD_QUEUE) {
			if (!this._overloadSince) this._overloadSince = now;
			else if (now - this._overloadSince > OVERLOAD_HOLD_MS) {
				if (!tracked) {
					this._needKey = true;
					return "overload";
				}
				this._remember(frameId);
				if (!this._lostSince) this._lostSince = now;
				return "lost";
			}
			return "decode";
		}
		this._overloadSince = 0;
		this._lostSince = 0;
		return "decode";
	}
	_remember(frameId) {
		this._lost.push(frameId);
		if (this._lost.length > LOST_MEMORY) this._lost.shift();
	}
}
`,Za=`/*
* This Source Code Form is subject to the terms of the Mozilla Public
* License, v. 2.0. If a copy of the MPL was not distributed with this
* file, You can obtain one at https://mozilla.org/MPL/2.0/.
*/
/**
* The frame rate a decoder that cannot keep up asks the server for.
*
* A decoder slower than the stream keeps a backlog, which the decode gate
* (lib/decode-gate.ts) answers by letting frames go: each backlog frame is
* latency on the screen, and each drop a repair on the wire. Asking the server
* for fewer frames removes both. Once the decoder has stood behind for
* ENGAGE_S seconds in a row, the pace is CAP_SHARE of the frames it turned out
* over them, never under CAP_FLOOR, and falls again the same way while it
* stays behind. After a wait of LIFT_S seconds keeping up the pace rises by
* LIFT_STEP, and falling behind within REGRET_S of a rise takes the rise back
* and doubles the wait before the next. A pace rising to CAP_CEILING asks for
* nothing. A second without frames, a still screen's, counts neither way.
* @module
*/
/** Mean frames of decode backlog over a second that count as behind. */
export const BEHIND_QUEUE = 4;
/** Seconds behind in a row before the pace falls. */
export const ENGAGE_S = 3;
/** Share of the frames the decoder turned out that the pace asks for. */
export const CAP_SHARE = .93;
/** The lowest pace, in frames per second. */
export const CAP_FLOOR = 10;
/** Seconds keeping up before the pace rises, doubled at each regret. */
export const LIFT_S = 20;
/** How far each rise goes. */
export const LIFT_STEP = 1.1;
/** How soon after a rise falling behind takes it back, in seconds. */
export const REGRET_S = 10;
/** A pace rising this high asks for nothing: no display the page follows runs faster. */
export const CAP_CEILING = 240;
export class DecodePace {
	/** The frames per second asked for, null for none. */
	cap;
	_frames;
	_decisions;
	_backlog;
	_drops;
	_behind;
	_behindFrames;
	_keeping;
	_wait;
	_second;
	_raisedAt;
	_beforeRise;
	constructor() {
		this.cap = null;
		this._frames = 0;
		this._decisions = 0;
		this._backlog = 0;
		this._drops = 0;
		this._behind = 0;
		this._behindFrames = 0;
		this._keeping = 0;
		this._wait = LIFT_S;
		this._second = 0;
		this._raisedAt = -Infinity;
		this._beforeRise = null;
	}
	/** A new decoder or stream, or a rate the user chose: the pace asks for nothing. */
	reset() {
		this.cap = null;
		this._frames = 0;
		this._decisions = 0;
		this._backlog = 0;
		this._drops = 0;
		this._behind = 0;
		this._behindFrames = 0;
		this._keeping = 0;
		this._wait = LIFT_S;
		this._second = 0;
		this._raisedAt = -Infinity;
		this._beforeRise = null;
	}
	/**
	* A frame the gate decided on.
	* @param backlog Frames the decoder had yet to decode then.
	* @param dropped Whether the gate let it, or the backlog, go.
	*/
	decided(backlog, dropped) {
		this._decisions++;
		this._backlog += backlog;
		if (dropped) this._drops++;
	}
	/** A frame the decoder turned out. */
	decoded() {
		this._frames++;
	}
	/**
	* Closes a second of the stream.
	* @returns The new pace where it changed (null: ask for nothing), undefined where it stayed.
	*/
	second() {
		const now = ++this._second;
		const frames = this._frames;
		const decisions = this._decisions;
		const behind = this._drops > 0 || decisions > 0 && this._backlog / decisions > BEHIND_QUEUE;
		this._frames = 0;
		this._decisions = 0;
		this._backlog = 0;
		this._drops = 0;
		if (!decisions) return undefined;
		const was = this.cap;
		if (behind) {
			this._keeping = 0;
			this._behindFrames += frames;
			if (++this._behind >= ENGAGE_S) {
				const pace = Math.max(CAP_FLOOR, Math.floor(CAP_SHARE * this._behindFrames / this._behind));
				this._behind = 0;
				this._behindFrames = 0;
				if (this._beforeRise !== null && now - this._raisedAt <= REGRET_S) {
					this.cap = this._beforeRise;
					this._wait *= 2;
				} else if (this.cap === null || pace < this.cap) {
					this.cap = pace;
				}
				this._beforeRise = null;
			}
		} else {
			this._behind = 0;
			this._behindFrames = 0;
			if (this.cap !== null && ++this._keeping >= this._wait) {
				this._keeping = 0;
				const raised = Math.ceil(this.cap * LIFT_STEP);
				this._beforeRise = this.cap;
				this._raisedAt = now;
				this.cap = raised >= CAP_CEILING ? null : raised;
			}
		}
		return this.cap !== was ? this.cap : undefined;
	}
}
`;function Qa(e){let t=e||(()=>performance.now()),n=-1/0,r=-1,i=0,a=0,o=()=>i>a?i:a;return{note(e){let o=t();if(e===r){let e=o-n;e>a&&(a=e)}else i=Math.max(a,i*.9),a=0,r=e;n=o},settled:()=>t()-n>=2+o(),waveGapMs:o,settleWaitMs:()=>2+o()}}function $a(e){let t=e||(()=>performance.now()),n=-1/0;return()=>n=Math.max(Math.trunc(t()*1e3),n+1)}function eo(e){let t=e,n=null,r=()=>{try{let e=new OffscreenCanvas(2,4),t=e.getContext(`2d`);if(!t)return!0;t.fillStyle=`#000`,t.fillRect(0,0,2,2),t.fillStyle=`#fff`,t.fillRect(0,2,2,2);let n=new VideoFrame(e,{timestamp:0}),r=new VideoFrame(n,{visibleRect:{x:0,y:0,width:2,height:2}});n.close();let i=new OffscreenCanvas(2,2).getContext(`2d`,{willReadFrequently:!0});return!i||(i.drawImage(r,0,0),r.close(),i.getImageData(0,1,1,1).data[0]<128)}catch{return!0}};return(e,i,a)=>{let o=e.visibleRect;if(!o||o.width<i||o.height<a||o.width===i&&o.height===a)return e;try{t===void 0&&(t=r());let s;if(t)s=new VideoFrame(e,{visibleRect:{x:o.x,y:o.y,width:i,height:a},displayWidth:i,displayHeight:a});else{n&&n.width===i&&n.height===a||(n=new OffscreenCanvas(i,a));let t=n.getContext(`2d`);if(!t)return e;t.drawImage(e,0,0,e.displayWidth,e.displayHeight),s=new VideoFrame(n,{timestamp:e.timestamp,...e.duration?{duration:e.duration}:{}})}return e.close(),s}catch{return e}}}var to=.93,no=1.1,ro=class{constructor(){E(this,`cap`,void 0),E(this,`_frames`,void 0),E(this,`_decisions`,void 0),E(this,`_backlog`,void 0),E(this,`_drops`,void 0),E(this,`_behind`,void 0),E(this,`_behindFrames`,void 0),E(this,`_keeping`,void 0),E(this,`_wait`,void 0),E(this,`_second`,void 0),E(this,`_raisedAt`,void 0),E(this,`_beforeRise`,void 0),this.cap=null,this._frames=0,this._decisions=0,this._backlog=0,this._drops=0,this._behind=0,this._behindFrames=0,this._keeping=0,this._wait=20,this._second=0,this._raisedAt=-1/0,this._beforeRise=null}reset(){this.cap=null,this._frames=0,this._decisions=0,this._backlog=0,this._drops=0,this._behind=0,this._behindFrames=0,this._keeping=0,this._wait=20,this._second=0,this._raisedAt=-1/0,this._beforeRise=null}decided(e,t){this._decisions++,this._backlog+=e,t&&this._drops++}decoded(){this._frames++}second(){let e=++this._second,t=this._frames,n=this._decisions,r=this._drops>0||n>0&&this._backlog/n>4;if(this._frames=0,this._decisions=0,this._backlog=0,this._drops=0,!n)return;let i=this.cap;if(r){if(this._keeping=0,this._behindFrames+=t,++this._behind>=3){let t=Math.max(10,Math.floor(to*this._behindFrames/this._behind));this._behind=0,this._behindFrames=0,this._beforeRise!==null&&e-this._raisedAt<=10?(this.cap=this._beforeRise,this._wait*=2):(this.cap===null||t<this.cap)&&(this.cap=t),this._beforeRise=null}}else if(this._behind=0,this._behindFrames=0,this.cap!==null&&++this._keeping>=this._wait){this._keeping=0;let t=Math.ceil(this.cap*no);this._beforeRise=this.cap,this._raisedAt=e,this.cap=t>=240?null:t}return this.cap===i?void 0:this.cap}},io=class{constructor({now:e=()=>performance.now()}={}){E(this,`_now`,void 0),E(this,`_lost`,void 0),E(this,`_lostSince`,void 0),E(this,`_overloadSince`,void 0),E(this,`_haveKey`,void 0),E(this,`_needKey`,void 0),this._now=e,this._lost=[],this._lostSince=0,this._overloadSince=0,this._haveKey=!1,this._needKey=!1}configured(){this._haveKey=!1,this._needKey=!0,this._reset()}invalidated(){this._needKey=!0}_reset(){this._lost.length=0,this._lostSince=0,this._overloadSince=0}decide(e,t,n,r){if(e)return this._haveKey=!0,this._needKey=!1,this._reset(),r>6?`flush`:`decode`;if(!this._haveKey||this._needKey)return`no_key`;let i=n!==void 0&&n!==t,a=this._now();for(;this._lost.length&&(t-this._lost[0]&65535)>=32768;)this._lost.shift();if(i&&this._lost.includes(n))return this._remember(t),a-this._lostSince>1e3?(this._needKey=!0,`overload`):`lost`;if(r>6){if(!this._overloadSince)this._overloadSince=a;else if(a-this._overloadSince>250)return i?(this._remember(t),this._lostSince||=a,`lost`):(this._needKey=!0,`overload`);return`decode`}return this._overloadSince=0,this._lostSince=0,`decode`}_remember(e){this._lost.push(e),this._lost.length>64&&this._lost.shift()}};li(),yr();var ao=null,oo=!1,so=ei().then(e=>(ao=e,e)),co=null,lo=128;function uo(e,t){let n=e-t>>>0;return n!==0&&n<2147483648}function fo(e){let t=new Uint8Array(e);if(e.byteLength<=2)return[];let n=t[1]&-129;if(!n)return co=null,[e.slice(2)];if(e.byteLength<6+n*4+1)return co=null,[];let r=(t[2]<<24|t[3]<<16|t[4]<<8|t[5])>>>0,i=6,a=[],o=[];for(let e=0;e<n;e++){let e=t[i+1]<<16|t[i+2]<<8|t[i+3];a.push(e>>10&16383),o.push(e&1023),i+=4}i+=1;let s=i;for(let e=0;e<n;e++)s+=o[e];if(s>e.byteLength)return co=null,[];let c=[];for(let t=0;t<n;t++)c.push({ts:r-a[t]>>>0,buf:e.slice(i,i+o[t])}),i+=o[t];if(c.push({ts:r,buf:e.slice(i)}),co===null)return co=r,[c[c.length-1].buf];let l=[],u=co;for(let e of c)uo(e.ts,u)&&(l.push(e.buf),u=e.ts);return co=u,l}function po(){let e=!1,t=null,s=null,c=!1,l=null,u=null,d=[`stream_info`,`stream_stats`,`display_settings`,`server_settings`,`server_apps`,`print_document`,`pipeline_status`,`stream_resolution`];function f(e){if(!x(e)||typeof e.type!=`string`)return!1;let t=e=>typeof e==`number`||typeof e==`string`;switch(e.type){case`stream_info`:return x(e.info);case`stream_stats`:return x(e.stats);case`display_settings`:case`server_settings`:return x(e.settings);case`server_apps`:case`pipeline_status`:return!0;case`print_document`:return typeof e.name==`string`&&typeof e.size_bytes==`number`;case`stream_resolution`:return t(e.width)&&t(e.height);default:return!1}}function p(e){return e}let m,h=null,g=null,_=null,v=!1,y,se,de,me=1,S;window.currentAudioBufferSize=0,window.currentAudioUnderrunSamples=0,window.currentAudioWorkletDropped=0,window.currentAudioDropped=0;let C=null,w=null,he=null,T=!1,_e=null,ve=0,ye=!1,be=!1,Se=0,Ce=!1,D=!0,O=[],we=0,k=!0,M=!0,Ee=!1,N=!1,Oe,Ae=-1,je=0,Me=-1,Fe=0,Ve=0,He=0,qe=0,Ye=4e3,Xe=0,Qe=!1,tt=!0,nt=new Set,rt=!1,it=null,at=!1,ot=!0,st=!0,F=null,ct=!1,lt=!1;Object.defineProperty(window,"webcamCodec",{configurable:!0,get:()=>F?F.codec:null});let ut=`auto`,dt,I=`primary`,ft=`right`,pt=[`use_paint_over_quality`,`cpu_encode_threading`],mt=new Set,ht=[`framerate`,`video_crf`,`video_fullcolor`,`video_10bit`,`video_streaming_mode`,`jpeg_quality`,`paint_over_jpeg_quality`,`use_cpu`,`cpu_encode_threading`,`video_paintover_crf`,`video_paintover_burst_frames`,`use_paint_over_quality`,`manual_resolution`,`manual_width`,`manual_height`,`encoder`,`scaleLocallyManual`,`use_browser_cursors`,`rate_control_mode`,`video_bitrate`,`force_aligned_resolution`,`scaling_dpi`],gt=null,_t=null,L=null,vt=null,yt=null,bt=null,xt=32e3,St=``,Ct=null,wt=null,Tt=null,Et=null,Dt=null,Ot=!1,R=0,kt=0,At=0,jt=null,Mt=null,Nt=!1,Pt=!1,Ft=null,It=null,Lt=[],Rt=0,zt=2e3,Bt=null,Vt=0,Ht=3e3,Ut=null,Wt=!1,Gt=0,Kt=0,qt=0,Jt=3e3,z=e=>`data:text/javascript;charset=utf-8,${encodeURIComponent(e)}`,B=1e3;window.manual_resolution=!1;let V=null,H=null,Yt=null,Xt=null,en={},tn={},nn=null,U=`h264enc`,rn=e=>e!==`jpeg`,an=!1,on=!1,sn=!1;function cn(){return An({useCssScaling:an,localScale:pn/96,manual:window.manual_resolution,displayId:I,layouts:t,shared:q,wayland:on})}let ln=0,un=0,W=null;function dn(){let e=cn();window.webrtcInput&&window.webrtcInput.setStreamDensity&&window.webrtcInput.setStreamDensity(e);let t=ln>0&&Math.abs(e-ln)>1e-6;ln=e,t&&I!==`primary`&&!window.manual_resolution&&Xt&&(console.log(`Stream density changed: ${e}.`),Xt())}let fn=!1,pn=96;function mn(){return window.manual_resolution?Fn(V,H):Pn()}function hn(){return an&&!window.manual_resolution?96:pn}function G(e){if(q||ga(`scaling_dpi`,null)!==null)return!1;let t=mn();return t!==pn&&(pn=t,console.log(`DPI follows ${e}: scaling_dpi -> ${t}.`),window.postMessage({type:`scalingDpiFollowed`,value:t},window.location.origin),!0)}let gn=window.devicePixelRatio||1;function _n(){let e=window.devicePixelRatio||1;e!==gn&&(gn=e,G(`devicePixelRatio changed`)&&Os(`devicePixelRatio changed`))}let vn=!0,yn=!0,bn=!0,xn=!0,Sn=!0;function wn(){let t=Sn,n=I===`display2`||I===`primary`&&e,r=n?!0:t;window.webrtcInput&&typeof window.webrtcInput.setUseBrowserCursors==`function`&&(console.log(`Applying effective cursor setting. Multi-monitor: ${n}, User Pref: ${t}, Final: ${r}`),window.webrtcInput.setUseBrowserCursors(r));try{window.postMessage({type:`effectiveCursorState`,value:r},window.location.origin)}catch{}}let Tn=!0;function En(){window.webrtcInput&&typeof window.webrtcInput.setRawPointerMotion==`function`&&window.webrtcInput.setRawPointerMotion(Tn)}let K=1;function Dn(){window.webrtcInput&&typeof window.webrtcInput.setTrackpadSpeed==`function`&&window.webrtcInput.setTrackpadSpeed(K)}let On=!0;function jn(){window.webrtcInput&&typeof window.webrtcInput.setGamepadRumble==`function`&&window.webrtcInput.setGamepadRumble(On)}let Mn=!0;function Nn(){window.webrtcInput&&typeof window.webrtcInput.setMacCmdAsCtrl==`function`&&window.webrtcInput.setMacCmdAsCtrl(Mn)}let Bn=!1;function Hn(){window.webrtcInput&&typeof window.webrtcInput.setMacCtrlClickAsRightClick==`function`&&window.webrtcInput.setMacCtrlClickAsRightClick(Bn)}let Un=!0;function Wn(){window.webrtcInput&&typeof window.webrtcInput.setShortcutsEnabled==`function`&&window.webrtcInput.setShortcutsEnabled(Un)}function Gn(){let e=window.innerHeight*.01;document.documentElement.style.setProperty(`--vh`,`${e}px`)}let Kn=0,qn=new qr,Jn=e=>qn.reencodePng(e).then(e=>e.result),Xn=!0,Zn=(()=>{let e=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform===`MacIntel`&&navigator.maxTouchPoints>1,t=/Firefox|FxiOS/.test(navigator.userAgent),n=/CriOS/.test(navigator.userAgent),r=(navigator.userAgentData&&navigator.userAgentData.brands||[]).some(e=>/Chromium|Google Chrome/.test(e.brand)),i=window.chrome!==void 0;return(r||i)&&!e&&!t&&!n})(),Qn=cr({isChromium:Zn,canRead:()=>!!yn,sendRequest:()=>{m&&m.readyState===WebSocket.OPEN&&m.send(`REQUEST_CLIPBOARD`)},digestBytes:async e=>{let{byteLength:t,hash:n}=await qn.hashBytes(e);return zn(t,n)}}),$n=tr(),nr=ir({worker:qn,clipboardSync:Qn,writer:$n,toPng:Jn,canWriteLocal:()=>bn&&xn,binaryEnabled:()=>Xn,isChromium:Zn,onPreview:(e,t)=>window.postMessage(or(e,t),window.location.origin),onImageWritten:e=>(console.log(`Successfully wrote image (${e}) from server to local clipboard.`),window.postMessage({type:`clipboardContentUpdate`,text:`Image (${e}) received from session and copied to clipboard.`},window.location.origin),Qn.captureLocalImageSig()),onImageWriteFailed:e=>Gc(e)}),rr=Yn(),ar=()=>rr.arm(),sr=()=>rr.consume(),ur=null;function fr(e,t,n){return ur?ur.sendExplicit(e,t,n):(n&&n(`not connected`,`clipboardSkipNotConnected`),Promise.resolve())}let pr=null,mr=0,_r=new URLSearchParams(window.location.search),yr=hr(),br=dr();if(br.startsWith(`#display2`)){I=`display2`;let e=br.split(`-`);if(e.length>1){let t=e[1];[`left`,`right`,`up`,`down`].includes(t)&&(ft=t)}}yr?(v=!0,console.log(`Client is running in Token Authentication mode.`)):br===`#shared`?(pr=`shared`,mr=void 0):br===`#player2`?(pr=`player2`,mr=1):br===`#player3`?(pr=`player3`,mr=2):br===`#player4`&&(pr=`player4`,mr=3);let xr=`idle`,Sr=!1,q=pr!==null,wr=!0;q&&console.log(`Client is running in ${pr} mode.`),I===`display2`&&console.log(`Client is running in Secondary Display mode.`),window.onload=()=>{};let Tr=Re(),Er=(e,t)=>{try{window.localStorage.setItem(e,t)}catch(t){console.warn(`Selkies: could not persist '${e}' to localStorage:`,t)}},Dr=`${Tr}_prefer_software_decode`,Or=e=>`${new Date().toISOString()} ${e}`,kr=e=>{let t=/^(\S+) (.+)$/s.exec(e||``);return t?`since ${t[1]}: ${t[2]}`:`since an earlier load`},Ar=!1;try{Ar=window.sessionStorage.getItem(Dr)!==null}catch(e){console.warn(`Selkies: could not read the software-decode preference:`,e)}let jr=Ar,Mr=-1/0,Nr=3e3,Pr=Ar?0:-1/0,Fr=!1,Ir=e=>{let t=!!(e&&e.full_range);if(t!==Fr&&(Fr=t,$))try{$.postMessage({type:`wireHints`,fullRange:t})}catch{}},Lr=(e,t=``)=>{if($)try{$.postMessage({type:`wireHints`,software:e})}catch{}Ar=e;try{e?window.sessionStorage.setItem(Dr,Or(t)):window.sessionStorage.removeItem(Dr)}catch(e){console.warn(`Selkies: could not store the software-decode preference:`,e)}},Rr=e=>Ar?{...e,hardwareAcceleration:`prefer-software`}:e;async function zr(e){if((await VideoDecoder.isConfigSupported(e)).supported)return e;if(e.hardwareAcceleration!==`prefer-software`)return null;let t={...e};return delete t.hardwareAcceleration,(await VideoDecoder.isConfigSupported(t)).supported?(Ar&&(console.warn(`[decode] This browser has no software decoder for ${e.codec}; leaving the choice of decoder to it.`),Lr(!1)),t):null}let Br=`${Tr}_crash_count`,Vr=!1,Ur=()=>{if(!(Vr||q)&&!(!((window.fps??0)>0)||!rn(U)||performance.now()<6e4)){Vr=!0;try{window.localStorage.removeItem(Br)}catch(e){console.warn(`Selkies: could not clear the decoder crash count:`,e)}}};function Wr(){let e=jr&&performance.now()-Mr<Nr;if(document.hidden||q||window.isFallingBack||e||fs||!k||U===`jpeg`||typeof VideoDecoder>`u`){qe=0;return}let t=performance.now();if(t-Xe<1e4&&Object.values(en).some(e=>e&&e.decoder.state===`unconfigured`)){qe=0;return}let n=t-He<Ye,r=He-Ve>Ye;!n||!r?qe=0:qe===0?qe=t:t-qe>=Ye&&(qe=0,Cl(Error(`decoder produced no output while chunks arrived`),`no_output`))}let Gr=60,Kr=null,Jr=null,Yr=null,Zr=null,Qr=new ro,$r=new io;function ei(){m&&m.readyState===WebSocket.OPEN&&m.send(`DECODE_PACE ${Zr||0}`)}function ti(e){Zr=e,console.info(e===null?`[decode] the decoder keeps up; the frame rate is the chosen one again.`:`[decode] the decoder keeps up with ${e} fps; asking for that.`),ei()}setInterval(()=>{if(_o||!rn(U))return;let e=Qr.second();e!==void 0&&ti(e)},1e3);let ni=25,J=!1,ii=!1,ai=!1,si=60,ci=90,li=!1,fi=!0,gi=18,_i=5,vi=!0,yi=32e4,bi=8e3,xi=!1,Si=`connecting`,Ci=``,wi={format:void 0,hardware:null},Y={starts:new Map,arrivals:new Map,decodeMs:0,frames:0,format:void 0,hardware:null,probed:``,config:null},Oi=new ma,Ai={keyframes:0,lost:0,keyframesAtOpen:0,lostAtOpen:0},Ni=va(e=>requestAnimationFrame(e)),Pi=null,Fi=0,Li=0;function Ri(e){let t=Y.arrivals.get(e);return Y.arrivals.delete(e),t>0?t:NaN}let zi=e=>performance.timeOrigin+e.presentationTime-Ri(Math.round(e.mediaTime*1e6));function Bi(e){let t=Y.starts.get(e.timestamp);t!==void 0&&(Y.starts.delete(e.timestamp),Y.decodeMs+=performance.now()-t,Y.frames++)}function Vi(e){let t=`${e.codec}:${e.codedWidth}x${e.codedHeight}`;t!==Y.probed&&(Y.probed=t,VideoDecoder.isConfigSupported({...e,hardwareAcceleration:`prefer-hardware`}).then(e=>{Y.probed===t&&(Y.hardware=!!e.supported,Wi())}).catch(()=>{}))}let Hi=null,Ui=new _a({transport:`websockets`,send:e=>{if(m&&m.readyState===WebSocket.OPEN)m.send(e);else throw Error(`not connected`)},isViewer:()=>q||g===`viewer`,onOpenChange:e=>{if(Y.starts.clear(),Y.arrivals.clear(),Y.decodeMs=0,Y.frames=0,Ai.keyframesAtOpen=Ai.keyframes,Ai.lostAtOpen=Ai.lost,$)try{$.postMessage({type:`statsOpen`,open:e})}catch{}if(m&&typeof m.setStats==`function`&&m.setStats(e),Ni.reset(),Li=0,Pi&&Pi.stop(),Pi=null,clearTimeout(Hi),Hi=null,!e)return;Fi=performance.now(),C&&(Pi=ya(C,Ni,zi)),Wi();let t=e=>{Hi=setTimeout(()=>{Gi(),t(1e3)},e)};t(500)}});function Wi(){let e=Co?wi:Y,t=U===`jpeg`,n=i(U),r=J&&b[n]||ae[n];r&&l&&l.width>0&&Oi.ask({type:`file`,video:{contentType:`video/${n===`vp8`?`webm`:`mp4`}; codecs="${r}"`,width:l.width,height:l.height,bitrate:bi*1e3,framerate:Gr||60}},`${r}:${l.width}x${l.height}`),Ui.setClient(Object.assign({codec:i(U)||U,resolution:l&&l.width>0?`${l.width}x${l.height}`:``,sink:St.split(/ \u2014 |; /)[0].replace(/\.$/,``),decode_path:t?Uo():``},ha({forcedSoftware:Ar&&!t,hardwareSupported:t?null:e.hardware,format:t?void 0:e.format,capable:t?null:Oi.efficient})))}function Gi(){if($&&co)try{$.postMessage({type:`decodeStats`});return}catch{}Ki(null)}function Ki(e){let t=e&&(e.frames>0||e.bytes>0)?e:{...Y};Y.decodeMs=0,Y.frames=0,Y.starts.size>64&&Y.starts.clear(),Y.arrivals.size>256&&Y.arrivals.clear(),t.bytes&&Ui.noteBytes(t.bytes),Wi();let n=performance.now(),r=(n-Fi)/1e3;Fi=n;let i=[Ni.take(),e&&e.shown].filter(Boolean),a=e=>i.reduce((t,n)=>t+n[e],0),o=Pi?Pi.read():{shown:0,dropped:0};Li+=a(`superseded`)+a(`refused`)+o.dropped;let s={fps:Pi&&!Pi.reported()&&(T||uo===`vtg`)||!(r>0)?window.fps:Math.round((a(`presented`)+o.shown)/r*10)/10,lost_frames:Ai.lost-Ai.lostAtOpen,frames_not_shown:Li,keyframe_requests:Ai.keyframes-Ai.keyframesAtOpen};a(`delays`)>0&&(s.present_ms=Math.round(a(`delaySum`)/a(`delays`)*100)/100),M&&(s.audio_buffer_ms=Math.round(window.currentAudioBufferDuration||0)),Ee&&(s.mic=`Opus, 32 kbps`),N&&F&&(s.webcam=`${String(F.codec||``).toUpperCase()} ${F.width}x${F.height} at ${F.fps} fps`),t.frames>0&&(s.decode_ms=Math.round(t.decodeMs/t.frames*100)/100),Ui.clientSample(s)}let qi=!1,Ji=!1,Yi=null,Xi=!1,Qi;window.fps=0,window.videoChunksReceived=0,window.videoDivertOn=!1,window.videoStripeRows={};let ta=0,na=new Set,ia=performance.now(),aa=performance.now(),X,oa,sa,ca=`cbr`,la=(e,t)=>{let n=`${Tr}_${e}`,r=n;I===`display2`&&ht.includes(e)&&(r=`${n}_${I}`);let i=window.localStorage.getItem(r);return i==null?t:parseInt(i)},ua=(e,t)=>{let n=`${Tr}_${e}`,r=n;I===`display2`&&ht.includes(e)&&(r=`${n}_${I}`);let i=window.localStorage.getItem(r),a=parseFloat(i??``);return i==null||isNaN(a)?t:a},da=(e,t)=>{let n=`${Tr}_${e}`,r=n;I===`display2`&&ht.includes(e)&&(r=`${n}_${I}`),t==null?window.localStorage.removeItem(r):Er(r,t.toString())},fa=e=>{let t=`${Tr}_${e}`;return I===`display2`&&ht.includes(e)?`${t}_${I}`:t},Z=(e,t)=>{let n=`${Tr}_${e}`,r=n;I===`display2`&&ht.includes(e)&&(r=`${n}_${I}`);let i=window.localStorage.getItem(r);return i===null?t:i.toString().toLowerCase()===`true`},pa=(e,t)=>{let n=`${Tr}_${e}`,r=n;I===`display2`&&ht.includes(e)&&(r=`${n}_${I}`),t==null?window.localStorage.removeItem(r):Er(r,t.toString())},ga=(e,t)=>{let n=`${Tr}_${e}`,r=n;return I===`display2`&&ht.includes(e)&&(r=`${n}_${I}`),window.localStorage.getItem(r)??t},xa=(e,t)=>{let n=`${Tr}_${e}`,r=n;I===`display2`&&ht.includes(e)&&(r=`${n}_${I}`),t==null?window.localStorage.removeItem(r):Er(r,t.toString())},Sa=za(fa,Tr),Ca=Sa.encoderPick,wa=Sa.fallbackTab;function Ta(){try{return window.localStorage.getItem(Ca)!==null}catch{return!1}}function Ea(e,t){try{window.localStorage.getItem(Ca)===null&&Er(Ca,ga(`encoder`,``)),window.sessionStorage.setItem(wa,Or(t))}catch{}xa(`encoder`,e)}function Da(e){xa(`encoder`,e);try{window.localStorage.removeItem(Ca),window.sessionStorage.removeItem(wa)}catch{}}function Oa(e){try{for(let[e,t]of Object.entries(La)){let n=fa(e);window.localStorage.getItem(`${n}_pick`)===null&&Er(`${n}_pick`,window.localStorage.getItem(n)??``),t===null?window.localStorage.removeItem(n):Er(n,t)}window.sessionStorage.setItem(wa,Or(e))}catch{}}Va(fa,Tr);try{let e=window.sessionStorage.getItem(wa),t=window.localStorage.getItem(Ca),n=[t===null?``:`the ${ga(`encoder`,``)} encoder (in place of ${t||`the server's`})`,/decoder crash/.test(e||``)?`on a decoder crash's safe settings`:``].filter(Boolean).join(` `);e!==null&&n&&console.warn(`[fallback] This tab streams ${n} ${kr(e)}. A new tab or visit puts the picks back.`);let r=window.sessionStorage.getItem(Sa.displayTab);r!==null&&console.warn(`[display] This tab streams with what its display does ${kr(r)}. A new tab or visit puts the picks back.`);let i=window.sessionStorage.getItem(Dr);i!==null&&console.warn(`[fallback] This tab decodes video in software ${kr(i)}.`);let a=Number(window.localStorage.getItem(Br))||0;a>0&&console.warn(`[fallback] Decoder crashes in this browser since its last healthy session: ${a}; from the third on, a crash takes the jpeg encoder.`)}catch{}function ka(e){let t=fa(`useCssScaling`),n=window.localStorage.getItem(`${t}_explicit_choice`)===`true`,r=pi(hi,e,{manualActive:!!window.manual_resolution||V>0},()=>n?window.localStorage.getItem(t):null);return hi.toServer(r)===!0}function Aa(e){return mi(Ti,e,{macDesktop:ze()},e=>ga(e,null))}function ja(e){return mi(Ei,e,{macDesktop:ze()},e=>ga(e,null))}function Ma(e){return mi(Di,e,{macDesktop:ze()},e=>ga(e,null))}function Na(e){console.log(`Sanitizing and storing settings based on server payload.`);let t={},n=e=>{let t=`${Tr}_${e}`;return I===`display2`&&ht.includes(e)?`${t}_${I}`:t};for(let r in e){if(!Object.prototype.hasOwnProperty.call(e,r))continue;let i=e[r],a=ki(r),o=n(a),s=window.localStorage.getItem(o)===null;if(i.min!==void 0&&i.max!==void 0){let e=ua(a,Number(i.default));s?window[r]=e:e<i.min||e>i.max?(console.log(`Sanitizing '${r}': stored value ${e} out of range [${i.min}-${i.max}]. Reverting to server default ${i.default}.`),window.localStorage.removeItem(o),window[r]=i.default,t[r]=i.default):window[r]=e}else if(i.allowed!==void 0){let e=!isNaN(parseFloat(i.allowed[0])),n=e?la(a,parseInt(String(i.value),10)).toString():ga(a,i.value),c=t=>{window[r]=e?parseInt(String(t),10):t};s?c(i.value):typeof n==`string`&&i.allowed.includes(n)?(c(n),e?da(a,parseInt(String(n),10)):xa(a,n)):(console.log(`Sanitizing '${r}': stored "${n}" not in allowed [${i.allowed.join(`, `)}]. Reverting to server default "${i.value}".`),window.localStorage.removeItem(o),c(i.value),t[r]=i.value)}else if(typeof i.value==`boolean`){let e=i.value;if(i.locked){let n=Z(a,!e);n!==e&&(console.log(`Sanitizing '${r}': setting is locked by server. Client value ${n} is being overwritten with ${e}.`),t[r]=e),window[r]=e}else if(s)window[r]=e,i.overridden&&(t[r]=e);else{let t=Z(a,e);window[r]=t,pa(a,t)}}else i.value!==void 0&&(window[r]=i.value)}return t}Gr=ua(`framerate`,Gr),ni=la(`video_crf`,ni),J=Z(`video_fullcolor`,J),ii=Z(`video_10bit`,ii),ai=Z(`video_streaming_mode`,ai),si=la(`jpeg_quality`,si),ci=la(`paint_over_jpeg_quality`,ci),li=Z(`use_cpu`,li),fi=Z(`cpu_encode_threading`,fi),gi=la(`video_paintover_crf`,gi),_i=la(`video_paintover_burst_frames`,_i),vi=Z(`use_paint_over_quality`,vi),yi=la(`audio_bitrate`,yi),qi=Z(`debug`,qi),U=ga(`encoder`,`h264enc`),ut=ga(`webcam_encoder`,`auto`),Qi=Z(`scaleLocallyManual`,!0),window.manual_resolution=Z(`manual_resolution`,!1),Oe=Z(`isGamepadEnabled`,!0),an=Z(`useCssScaling`,!1),fn=Z(`trackpadMode`,!1),ca=ga(`rate_control_mode`,ca),bi=la(`video_bitrate`,bi),vn=Z(`antiAliasingEnabled`,!0),Sn=Z(`use_browser_cursors`,!0),Tn=Z(`raw_pointer_motion`,Cn.rawPointerMotion),K=ua(`trackpad_speed`,1),On=Z(`gamepad_rumble`,!0),Xn=Z(`enable_binary_clipboard`,Xn),yn=Z(`clipboard_in_enabled`,!0),xn=Z(`clipboard_seamless`,!0),Un=Z(`keyboard_shortcuts`,!0),bn=Z(`clipboard_out_enabled`,!0);let Ia=ea({automatic:Z(`print_auto`,!0)});xi=Z(`force_aligned_resolution`,xi),q?(V=1280,H=720,console.log(`Shared mode: Initialized manual_width/Height to ${V}x${H}`)):(V=la(`manual_width`,null),H=la(`manual_height`,null)),pn=ga(`scaling_dpi`,null)===null?mn():la(`scaling_dpi`,96);let Ra=!1,Ba=e=>{Ra=!!e;let t=window.webrtcInput;t&&e&&typeof t.enterGamingMode==`function`?t.enterGamingMode():t&&typeof t.enterFullscreen==`function`?t.enterFullscreen():document.fullscreenElement===null&&document.documentElement.requestFullscreen(e?{keyboardLock:`browser`}:void 0).catch(()=>{})},Wa=()=>{oa&&oa.classList.add(`hidden`),X&&X.classList.add(`hidden`),Tc(),console.log(`playStream called in WebSocket mode - UI elements hidden.`)},Ga=()=>{if(X){let e=Ci||Si;X.textContent=e&&e.charAt(0).toUpperCase()+e.slice(1)}};window.applyTimestamp=e=>{let t=new Date;return`[${`${t.getHours()}:${t.getMinutes()}:${t.getSeconds()}`}] ${e}`};let Q=e=>{let t=xi?16:2;return Math.floor(e/t)*t},Ka=typeof MediaStreamTrackGenerator<`u`,qa=!1,$=null,Ja=null,to=!0,no=!1,co=!1,uo=null,po=null,mo=!1,ho=null,go=0,_o=!1,vo=null,yo=0,bo=0,xo=null,So=!1,Co=!1,wo=!1,To=0,Eo=!1,Do=0,Oo=!1,ko=0;function Ao(){if(!(uo===`canvas`&&be&&Ja&&l&&l.width>=640&&Ja.width<640)){ko=0;return}let e=performance.now();ko?e-ko>1500&&(Oo=!0,console.info(`[Selkies] worker canvas placeholder never took a committed frame; presenting on the page canvas instead.`),Ko()):ko=e}let jo=`
${Xa.replace(/^export /gm,``)}
${Za.replace(/^export /gm,``)}
// Video sink and optional in-worker decoder. The sink is a worker-only
// VideoTrackGenerator (its track transferred to the page for <video>.srcObject) or a
// transferred OffscreenCanvas. Encoded chunks are decoded here so no decoded frame
// crosses the thread boundary; a frame transferred in (m.frame) is the warm-up path.
let mode = null, oc = null, ctx = null, writer = null, closed = false, presented = false;
let dec = null, decConfig = null;
const gate = new DecodeGate();
// The frame rate the page asks the server for while the decoder cannot keep up (lib/decode-pace.ts).
const pace = new DecodePace();
function resetPace() {
  const was = pace.cap;
  pace.reset();
  if (was !== null) self.postMessage({ type: 'decodePace', fps: null });
}
// Decode figures, gathered only while the page has its stats open and posted as it samples.
let statsOpen = false, statsBytes = 0, statsDecodeMs = 0, statsFrames = 0;
// What reaches the screen from here (lib/present-meter.ts): a canvas draw lands
// at this thread's next animation frame, and the arrival the socket's thread
// dated a frame with is kept by its decode timestamp until then. WebKit's Linux
// ports commit a worker canvas by a task queued behind the draw and run a busy
// worker's animation frames only once its queue drains, which would fold draws
// it committed one by one into one; there a draw lands at the next task.
const createPresentMeter = ${va.toString()};
const isSkiaWebKit = ${Ke.toString()};
const shown = createPresentMeter(typeof requestAnimationFrame !== 'function' ? null
  : isSkiaWebKit(navigator.userAgent, navigator.platform) ? (land) => setTimeout(land, 0)
  : (land) => requestAnimationFrame(land));
const arrivedAt = new Map();
let compositeArrival = -Infinity;
const arrivalOf = (timestamp) => {
  const at = arrivedAt.get(timestamp);
  arrivedAt.delete(timestamp);
  return at > 0 ? at : NaN;
};
// What the decoder turns out, told to the page whenever it changes (tellFacts).
let statsFormat, statsHardware = null, statsProbed = null, toldFormat, toldHardware = null;
const decodeStarts = new Map();
function noteDecoded(f) {
  const started = decodeStarts.get(f.timestamp);
  if (started === undefined) return;
  decodeStarts.delete(f.timestamp);
  statsDecodeMs += performance.now() - started;
  statsFrames++;
}
// Whether the engine has a hardware decoder for the configured stream, asked once per configuration.
function probeHardware(codec, w, h) {
  const probed = codec + ':' + w + 'x' + h;
  if (probed === statsProbed || typeof VideoDecoder === 'undefined') return;
  statsProbed = probed;
  VideoDecoder.isConfigSupported({ codec: codec, codedWidth: w, codedHeight: h, hardwareAcceleration: 'prefer-hardware' })
    .then((r) => { if (statsProbed === probed) { statsHardware = !!r.supported; tellFacts(); } })
    .catch(() => {});
}
// Tells the page, once per change, the pixel format of the decoder's frames and
// whether the engine has a hardware decoder for its configuration.
function tellFacts() {
  if (statsFormat === toldFormat && statsHardware === toldHardware) return;
  toldFormat = statsFormat; toldHardware = statsHardware;
  self.postMessage({ type: 'decodeFacts', format: statsFormat, hardware: statsHardware });
}
function setStatsOpen(open) {
  statsOpen = open;
  decodeStarts.clear();
  statsBytes = 0; statsDecodeMs = 0; statsFrames = 0;
  shown.reset(); arrivedAt.clear(); compositeArrival = -Infinity;
}
// The figures since the page's last sample, posted when it takes the next.
function postDecodeStats() {
  self.postMessage({ type: 'decodeStats', bytes: statsBytes, decodeMs: statsDecodeMs, frames: statsFrames, shown: shown.take() });
  statsBytes = 0; statsDecodeMs = 0; statsFrames = 0;
  if (decodeStarts.size > 64) decodeStarts.clear();
  if (arrivedAt.size > 64) arrivedAt.clear();
}
// Consecutive backpressure drops; a stalled consumer never resumes on its own.
let sinkDrops = 0;
// Keyframe-request throttle while decode is backed up.
let lastNeedKey = 0;
const sendNeedKey = (reason) => {
  const now = Date.now();
  if (now - lastNeedKey < 800) return;
  lastNeedKey = now;
  self.postMessage({ type: 'needKeyframe', reason });
};
const ack = () => self.postMessage({ ack: true });
// The decoded frame waiting for the canvas and when it arrived, and when the
// canvas last finished a draw and how long that draw took.
let waiting = null, waitingAt = NaN, drawQueued = false, drawnAt = -Infinity, drawCost = 0;

// Present one decoded VideoFrame on the active sink, which consumes it; at is
// when it arrived, NaN where unknown. While this thread keeps up with the
// canvas, that is, has been free of drawing for as long as its last draw took,
// a frame is drawn at once, since a timer would only add its own delay.
// Otherwise the canvas takes only the newest frame, drawn by a zero-delay
// timer once the work queued ahead of it has run (WebKit fires a worker's
// timers only while no message waits): a drawImage of a VideoFrame costs
// WebKit 5 to 25 ms and at times over 100, so drawing every frame saturates
// this thread, whose timers then starve while the decode queue grows until
// the gate drops frames. A frame replaced before its draw is closed and
// counted as not shown.
function present(f, at) {
  presentedFrames++;
  if (statsOpen) noteDecoded(f);
  if (mode === 'vtg' && writer && !closed) {
    // Drop on sink backpressure.
    if (writer.desiredSize !== null && writer.desiredSize <= 0) {
      f.close();
      if (statsOpen) shown.refused();
      if (++sinkDrops >= 30) { closed = true; self.postMessage({ type: 'error' }); }
      return;
    }
    sinkDrops = 0;
    // write() consumes/closes f on success; on reject (writable errored) it does NOT, so close it here to avoid leaking the frame.
    writer.write(f).catch(() => { try { f.close(); } catch (_) {} closed = true; self.postMessage({ type: 'error' }); });
    return;
  }
  if (!ctx) { f.close(); return; }
  dropWaiting();
  waiting = f;
  waitingAt = at;
  if (drawQueued) return;
  if (performance.now() - drawnAt >= drawCost) { drawWaiting(); return; }
  drawQueued = true;
  setTimeout(drawWaiting, 0);
}

// Closes the frame waiting for the canvas, replaced by a newer one or left
// behind by the decoder that made it.
function dropWaiting() {
  if (!waiting) return;
  waiting.close();
  waiting = null;
  if (statsOpen) shown.superseded(1);
}

function drawWaiting() {
  drawQueued = false;
  const f = waiting, at = waitingAt;
  if (!f) return;
  waiting = null;
  try {
    if (oc.width !== f.displayWidth || oc.height !== f.displayHeight) { oc.width = f.displayWidth; oc.height = f.displayHeight; }
    const start = performance.now();
    ctx.drawImage(f, 0, 0);
    drawnAt = performance.now();
    drawCost = drawnAt - start;
    if (statsOpen) shown.drawn(at);
    // Tell the page the OffscreenCanvas has real content so it can hide the
    // main canvas (hiding it before this point flashes black).
    if (!presented) { presented = true; self.postMessage({ type: 'presented' }); }
  } finally { f.close(); }
}

function closeDecoder() {
  dropWaiting();
  if (dec) { try { if (dec.state !== 'closed') dec.close(); } catch (_) {} dec = null; }
  gate.configured();
  wireCodec = null; wireW = 0; wireH = 0; wireDesc = null;
}

function configureDecoder(codec, w, h, software, description) {
  // Another picture size costs the decoder another rate; a new codec string
  // alone, such as the level a lower rate declares, does not.
  if (decConfig && (decConfig.codedWidth !== w || decConfig.codedHeight !== h)) resetPace();
  closeDecoder();
  try {
    dec = new VideoDecoder({ output: (f) => {
                               pace.decoded(); statsFormat = f.format; tellFacts();
                               const at = statsOpen ? arrivalOf(f.timestamp) : NaN;
                               present(decConfig ? fitFrameToStream(f, decConfig.codedWidth, decConfig.codedHeight) : f, at);
                             },
                             error: () => { closeDecoder(); self.postMessage({ type: 'decoderError' }); } });
    // configure() is synchronous, so the next chunk decodes without an async gap and
    // an unsupported config surfaces via error(). The page owns the acceleration
    // preference; unset, the UA default takes a hardware decoder where there is one,
    // and the pinned SPS level keeps it from re-initializing mid-stream.
    const cfg = { codec: codec, codedWidth: w, codedHeight: h, optimizeForLatency: true };
    if (software) cfg.hardwareAcceleration = 'prefer-software';
    if (description) cfg.description = description;
    cfg.colorSpace = decoderColorSpace(codec, wireFullRange);
    dec.configure(cfg);
    decConfig = cfg;
    probeHardware(codec, w, h);
    // A keyframe is required after (re)configure.
    gate.configured();
    return true;
  } catch (err) { closeDecoder(); self.postMessage({ type: 'decoderError' }); return false; }
}

// frameId and reference come off the wire header; a frame that names itself
// predicts from nothing the encoder can say (DecodeGate).
function decodeChunk(key, data, timestamp, frameId, reference, at) {
  if (!dec || dec.state !== 'configured') return;
  const decision = gate.decide(key, frameId, reference, dec.decodeQueueSize);
  pace.decided(dec.decodeQueueSize, decision !== 'decode');
  if (decision === 'lost') { self.postMessage({ type: 'lostFrame', id: frameId }); return; }
  if (decision === 'flush') {
    try { dec.reset(); dec.configure(decConfig); }
    catch (err) { closeDecoder(); self.postMessage({ type: 'decoderError' }); return; }
  } else if (decision !== 'decode') { sendNeedKey(decision); return; }
  if (statsOpen) {
    decodeStarts.set(timestamp, performance.now());
    if (at > 0) arrivedAt.set(Math.trunc(timestamp), at);
  }
  try { dec.decode(new EncodedVideoChunk({ type: key ? 'key' : 'delta', timestamp: timestamp, data: data })); }
  catch (err) { closeDecoder(); self.postMessage({ type: 'decoderError' }); }
}

// Raw stripes routed straight from the socket worker, so decode and
// presentation never touch the page. The header is parsed here and the codec
// is derived from each keyframe's SPS; hints carry the page's fallback guess
// and acceleration preference. Wire stats go up once a second for the page's
// counters, watchdogs, and fps, with the row layout this side is decoding.
let wireCodec = null, wireW = 0, wireH = 0, wireHint = null, wireSoftware = false, wireChromium = false;
// The range the session converted at, and the one each decoder was configured
// with: a decoder outlives the report that names the range, so a change has to
// reach it as a reconfigure rather than only the next configure.
let wireFullRange = false, wireRange = false;
// H.264 as this engine takes it: Annex B as sent, or length-prefixed NAL units
// behind the key frame's avcC description where Annex B is refused.
let wireAvcc = false, wireDesc = null;
const avcFramed = (codec) => wireAvcc && typeof codec === 'string' && codec.startsWith('avc1');
// The codec the page's encoder streams; frames of another are the stream it
// just left, still in flight, and must not build (and lose) a decoder here.
let wireExpect = null;
let wireChunks = 0, wireFrames = 0, wireLastId = -1, wireStatsTimer = null, wireGen = 0;
// The codec helpers by source: a bundler renames the module bindings they
// share, which a stringified function would carry in here unresolved.
${Ya.replace(/^export /gm,``)}

// JPEG, the striped mode, decodes, composites, and presents in here: each
// stripe decoded in the worker and drawn onto a persistent back-buffer so
// undamaged rows survive, presented by the page's rule -- last row landed, or
// the socket and decoders proven quiet (the stripe clock), else at the
// frame-id boundary -- with the presented id going back over the wire port so
// the server paces against what reached the screen.
const createStripeClock = ${Qa.toString()};
const createChunkStamp = ${$a.toString()};
const createFrameFit = ${eo.toString()};
const fitFrameToStream = createFrameFit();
const chunkStamp = createChunkStamp();
const JPEG_STRIPE_REORDER_WINDOW = 256;
let stripedOn = false, wirePort = null;
let jpegLastRowId = {}, jpegRowHeights = {}, jpegPending = 0;
let stripeBack = null, stripeBackCtx = null;
let stripeGeomW = 0, stripeGeomH = 0, stripeGeomKnown = false;
let stripePendingId = null, stripeDirty = false, stripeBottom = false;
let settleTimer = null;
let presentedFrames = 0, wireDimsW = 0, wireDimsH = 0;
const stripeClock = createStripeClock();

function closeStripeState() {
  jpegLastRowId = {}; jpegRowHeights = {}; jpegPending = 0;
  stripePendingId = null; stripeDirty = false; stripeBottom = false;
  if (settleTimer) { clearTimeout(settleTimer); settleTimer = null; }
}

// Grows to cover every stripe seen; an explicit geometry change rebuilds it.
function stripeEnsureBack(minW, minH) {
  const w = Math.max(stripeGeomW, minW), h = Math.max(stripeGeomH, minH);
  if (!(w > 0) || !(h > 0)) return false;
  if (!stripeBack) {
    stripeBack = new OffscreenCanvas(w, h);
    stripeBackCtx = stripeBack.getContext('2d', { desynchronized: true, alpha: false });
  } else if (stripeBack.width < w || stripeBack.height < h) {
    const old = stripeBack;
    stripeBack = new OffscreenCanvas(Math.max(old.width, w), Math.max(old.height, h));
    stripeBackCtx = stripeBack.getContext('2d', { desynchronized: true, alpha: false });
    try { stripeBackCtx.drawImage(old, 0, 0); } catch (err) {}
  }
  return true;
}

function stripeDrained() {
  return jpegPending === 0;
}

function stripePresent() {
  if (!stripeBack || !stripeDirty) return;
  stripeDirty = false; stripeBottom = false;
  presentedFrames++;
  const at = compositeArrival > 0 ? compositeArrival : NaN;
  compositeArrival = -Infinity;
  if (stripePendingId !== null && wirePort) {
    try { wirePort.postMessage({ presentedId: stripePendingId }); } catch (err) {}
  }
  // A shared viewer learns JPEG's geometry from the composite itself.
  if (!stripeGeomKnown && (stripeBack.width !== wireDimsW || stripeBack.height !== wireDimsH)) {
    wireDimsW = stripeBack.width; wireDimsH = stripeBack.height;
    self.postMessage({ type: 'wireDims', w: wireDimsW, h: wireDimsH });
  }
  if (mode === 'vtg' && writer && !closed) {
    let f = null;
    try { f = new VideoFrame(stripeBack, { timestamp: performance.now() * 1000 }); }
    catch (err) { return; }
    present(f, at);
    return;
  }
  if (ctx) {
    if (oc.width !== stripeBack.width || oc.height !== stripeBack.height) {
      oc.width = stripeBack.width; oc.height = stripeBack.height;
    }
    try { ctx.drawImage(stripeBack, 0, 0); } catch (err) {}
    if (statsOpen) shown.drawn(at);
    if (!presented) { presented = true; self.postMessage({ type: 'presented' }); }
  }
}

function stripeScheduleSettle() {
  if (settleTimer) return;
  const wait = Math.max(1, Math.ceil(stripeClock.settleWaitMs()));
  settleTimer = setTimeout(() => {
    settleTimer = null;
    if (!stripeDirty) return;
    if (stripeDrained() && stripeClock.settled()) { stripePresent(); return; }
    stripeScheduleSettle();
  }, wait);
}

// A new frame id proves the previous frame complete, so it goes up first
// unless quiet already presented it.
function stripeBoundary(frameId) {
  if (stripePendingId !== null && frameId !== stripePendingId && stripeDirty &&
      !(stripeDrained() && stripeClock.settled())) {
    stripePresent();
  }
  stripePendingId = frameId;
}

function stripeMaybePresent() {
  if (!stripeDirty) return;
  if (stripeDrained() && (stripeBottom || stripeClock.settled())) { stripePresent(); return; }
  stripeScheduleSettle();
}

// Draws one decoded stripe at its row offset; always consumes the image. at is
// when the stripe arrived; the composite dates from its newest.
function stripeCompose(image, y, h, frameId, at) {
  const w = image.displayWidth !== undefined ? image.displayWidth : image.width;
  if (!stripeEnsureBack(w, y + h)) { try { image.close(); } catch (err) {} return; }
  stripeBoundary(frameId);
  if (at > compositeArrival) compositeArrival = at;
  try { stripeBackCtx.drawImage(image, 0, y); stripeDirty = true; } catch (err) {}
  try { image.close(); } catch (err) {}
  if (stripeGeomKnown && y + h >= stripeGeomH) stripeBottom = true;
  stripeMaybePresent();
}

function onJpegStripe(buffer, at) {
  if (buffer.byteLength < 7) return;
  const head = new Uint8Array(buffer, 0, 6);
  const frameId = (head[2] << 8) | head[3];
  const y = (head[4] << 8) | head[5];
  wireChunks++;
  if (frameId !== wireLastId) { wireFrames++; wireLastId = frameId; }
  stripeClock.note(frameId);
  const data = buffer.slice(6);
  if (data.byteLength === 0) return;
  const done = (image) => {
    jpegPending--;
    if (!image) { stripeMaybePresent(); return; }
    const last = jpegLastRowId[y];
    if (last !== undefined) {
      const behindBy = (last - frameId) & 0xFFFF;
      if (behindBy > 0 && behindBy <= JPEG_STRIPE_REORDER_WINDOW) {
        try { image.close(); } catch (err) {}
        stripeMaybePresent();
        return;
      }
    }
    jpegLastRowId[y] = frameId;
    const h = image.displayHeight !== undefined ? image.displayHeight : image.height;
    jpegRowHeights[y] = h;
    stripeCompose(image, y, h, frameId, at);
  };
  if (typeof ImageDecoder !== 'undefined') {
    let d = null;
    try { d = new ImageDecoder({ data: data, type: 'image/jpeg' }); }
    catch (err) { return; }
    jpegPending++;
    d.decode().then((r) => { try { d.close(); } catch (err) {} done(r.image); })
      .catch(() => { try { d.close(); } catch (err) {} done(null); });
  } else if (typeof createImageBitmap === 'function') {
    jpegPending++;
    createImageBitmap(new Blob([data], { type: 'image/jpeg' })).then(done).catch(() => done(null));
  }
}

// A wire message is the bytes, or while the page has its stats open, the bytes
// with the arrival the socket's thread dated them with.
function onWire(message) {
  const buffer = message instanceof ArrayBuffer ? message : message && message.buffer;
  const at = message instanceof ArrayBuffer ? NaN : message && message.at;
  if (!(buffer instanceof ArrayBuffer) || buffer.byteLength < 1) return;
  statsBytes += buffer.byteLength;
  if (stripedOn) {
    const type = new Uint8Array(buffer, 0, 1)[0];
    if (type === 0x03) onJpegStripe(buffer, at);
    return;
  }
  if (buffer.byteLength < 13) return;
  const head = new Uint8Array(buffer, 0, 12);
  if (wireExpect && wireCodecName(head[1]) !== wireExpect) return;
  const key = wireFrameIsKey(head[1]);
  const frameId = (head[2] << 8) | head[3];
  const w = (head[6] << 8) | head[7];
  const h = (head[8] << 8) | head[9];
  const reference = (head[10] << 8) | head[11];
  wireChunks++;
  if (frameId !== wireLastId) { wireFrames++; wireLastId = frameId; }
  const payload = buffer.slice(12);
  const bytes = new Uint8Array(payload);
  let codec = wireCodec;
  if (key) codec = codecStringFor(wireCodecName(head[1]), bytes, w, h, 0, false, wireChromium);
  else if (!codec) codec = wireHint;
  if (!codec) { sendNeedKey('no_codec'); return; }
  const framed = avcFramed(codec);
  const desc = key && framed ? avcDescription(bytes) : wireDesc;
  if (!dec || dec.state !== 'configured' || codec !== wireCodec || w !== wireW || h !== wireH
      || wireRange !== wireFullRange || (key && framed && !sameBytes(desc, wireDesc))) {
    // Only a keyframe may (re)configure: deltas against a lost state are noise.
    if (!key) { sendNeedKey('no_key'); return; }
    if (!configureDecoder(codec, w, h, wireSoftware, desc)) return;
    wireCodec = codec; wireW = w; wireH = h; wireDesc = desc; wireRange = wireFullRange;
    self.postMessage({ type: 'wireDims', w: w, h: h });
  }
  decodeChunk(key, framed ? annexbToAvcc(bytes) : payload, chunkStamp(), frameId, reference, at);
}

const jpegCaps = {
  jpegDecode: typeof ImageDecoder !== 'undefined' || typeof createImageBitmap === 'function',
};
if (typeof VideoTrackGenerator !== 'undefined') {
  try {
    const g = new VideoTrackGenerator();
    writer = g.writable.getWriter();
    mode = 'vtg';
    self.postMessage(Object.assign({ type: 'mode', mode: 'vtg', track: g.track }, jpegCaps), [g.track]);
  } catch (e) { self.postMessage(Object.assign({ type: 'mode', mode: 'canvas' }, jpegCaps)); }
} else {
  self.postMessage(Object.assign({ type: 'mode', mode: 'canvas' }, jpegCaps));
}

self.onmessage = (e) => {
  const m = e.data;
  // WebKit's Skia ports race the page's paint on an accelerated worker canvas and crash
  // the web process; an unaccelerated one stays out of the race.
  if (m.canvas) {
    oc = m.canvas;
    ctx = oc.getContext('2d', { desynchronized: true, willReadFrequently: isSkiaWebKit(navigator.userAgent, navigator.platform) });
    if (!mode) mode = 'canvas';
    return;
  }
  if (m.type === 'decoderConfig') { configureDecoder(m.codec, m.codedWidth, m.codedHeight, m.software, m.description || null); return; }
  if (m.type === 'closeDecoder') { closeDecoder(); return; }
  if (m.type === 'decodePaceReset') { pace.reset(); return; }
  if (m.type === 'statsOpen') { setStatsOpen(!!m.open); return; }
  if (m.type === 'decodeStats') { postDecodeStats(); return; }
  if (m.type === 'chunk') {
    // Not ready yet; the page will resend a keyframe.
    decodeChunk(m.key, m.data, m.timestamp, m.frameId, m.reference, m.at);
    return;
  }
  if (m.type === 'wireIn') {
    if (m.codecHint) wireHint = m.codecHint;
    wireSoftware = !!m.software;
    wireChromium = !!m.chromium;
    wireAvcc = !!m.avcc;
    wireFullRange = !!m.fullRange;
    // Another socket: the last one's port is let go, its frames stale, and the
    // counts start over under the page's generation for this wiring.
    if (wirePort && wirePort !== m.port) wirePort.onmessage = null;
    wireGen = m.gen || 0;
    wireChunks = 0; wireFrames = 0; wireLastId = -1; presentedFrames = 0;
    wirePort = m.port;
    m.port.onmessage = (ev) => onWire(ev.data);
    if (!wireStatsTimer) {
      wireStatsTimer = setInterval(() => {
        if (!wireChunks && !presentedFrames) return;
        const rows = {};
        if (stripedOn) {
          for (const y in jpegRowHeights) rows[y] = jpegRowHeights[y];
        } else if (dec && wireH > 0) {
          rows[0] = wireH;
        }
        self.postMessage({ type: 'wireStats', gen: wireGen, chunks: wireChunks, frames: wireFrames, lastId: wireLastId, presents: presentedFrames, rows: rows });
        wireChunks = 0; wireFrames = 0; presentedFrames = 0;
        if (!stripedOn && dec) {
          const fps = pace.second();
          if (fps !== undefined) self.postMessage({ type: 'decodePace', fps: fps });
        }
      }, 1000);
    }
    return;
  }
  if (m.type === 'wireMode') {
    const striped = !!m.striped;
    wireExpect = m.codec || null;
    if (striped !== stripedOn) {
      stripedOn = striped;
      // The sink re-announces in the new mode, so the page re-hides its
      // canvas even when the old mode had already consumed 'presented'.
      presented = false;
      if (striped) closeDecoder(); else closeStripeState();
    }
    return;
  }
  if (m.type === 'wireGeom') {
    const know = m.w > 0 && m.h > 0;
    if (know && (m.w !== stripeGeomW || m.h !== stripeGeomH)) {
      stripeGeomW = m.w; stripeGeomH = m.h;
      if (stripeBack && (stripeBack.width !== m.w || stripeBack.height !== m.h)) {
        // A real geometry change; the server keyframes it, so stale rows go.
        stripeBack = null; stripeBackCtx = null;
        stripeDirty = false; stripePendingId = null;
        jpegLastRowId = {}; jpegRowHeights = {};
      }
    }
    stripeGeomKnown = stripeGeomKnown || know;
    return;
  }
  if (m.type === 'wireHints') {
    if (m.codecHint) wireHint = m.codecHint;
    if (m.software !== undefined) wireSoftware = !!m.software;
    if (m.fullRange !== undefined && !!m.fullRange !== wireFullRange) {
      wireFullRange = !!m.fullRange;
      if (dec) sendNeedKey('color_range');
    }
    if (m.chromium !== undefined) wireChromium = !!m.chromium;
    if (m.avcc !== undefined) wireAvcc = !!m.avcc;
    return;
  }
  // Fallback: a main-thread-decoded frame transferred in.
  if (m.frame) {
    present(m.frame, m.at);
    ack();
  }
};`;function Mo(){try{if(typeof MediaStreamTrackGenerator<`u`){let e=new MediaStreamTrackGenerator({kind:`video`});return{track:e,writable:e.writable}}}catch(e){console.warn(`MediaStreamTrackGenerator unavailable, using canvas:`,e)}return null}function No(){if(!C||!C.paused||!C.srcObject)return;let e=C.play();e&&e.catch&&e.catch(e=>{C.paused&&!Ce&&(Ce=!0,console.warn(`Video playback refused (${e&&e.name}): the browser waits for a user gesture; the next press or key starts it.`))})}function Po(){if(C&&C.paused&&C.srcObject){let e=C.play();Ce&&xl(),e&&e.then&&e.then(()=>{Ce&&(Ce=!1,console.log(`Video playback started on a user gesture.`))},()=>{})}y&&y.state===`suspended`&&y.resume().catch(()=>{})}function Fo(){if(w)return!0;if(!C)return!1;let e=Mo();if(!e)return!1;he=e.track;try{w=e.writable.getWriter()}catch(e){console.warn(`track writer failed:`,e);try{he.stop()}catch{}return he=null,!1}if(w.closed&&w.closed.catch){let e=w;w.closed.catch(()=>{w===e&&$o()})}try{C.srcObject=new MediaStream([he])}catch(e){console.warn(`srcObject failed:`,e);try{w.close()}catch{}w=null;try{he.stop()}catch{}return he=null,!1}return No(),!0}function Io(){if(w){try{w.close()}catch{}w=null}if(he){try{he.stop()}catch{}he=null}if(C)try{C.srcObject=null}catch{}}function Lo(e){if(!Fo())return!1;if(!T&&(T=!0,_e=null,ye=!1,no&&uo!==`vtg`&&Ja&&(no=!1,be=!1,Ja.style.display=`none`),C)){if(C.style.display=`block`,C.style.objectFit=`fill`,No(),typeof C.requestVideoFrameCallback==`function`){let e=++Se;C.requestVideoFrameCallback(()=>{e===Se&&T&&(ye=!0,l&&(l.style.display=`none`))})}else ye=!0}if(l&&C&&(ye&&l.style.display!==`none`&&(l.style.display=`none`),(D||_e===null)&&(_e=l.style.cssText,C.style.cssText=_e,C.style.display=`block`,C.style.objectFit=`fill`,D=!1)),!ye&&l&&u&&l.width>0&&l.height>0)try{u.drawImage(e,0,0)}catch{}if(w.desiredSize!==null&&w.desiredSize<=0)return e.close(),Ui.open&&Ni.refused(),++ve>=30&&(console.warn(`Video track sink stalled (${ve} consecutive drops); rebuilding it.`),$o()),!0;ve=0;let t=w;return w.write(e).catch(()=>{try{e.close()}catch{}w===t&&$o()}),!0}function Ro(){if($&&l&&l.width>0&&l.height>0)try{$.postMessage({type:`wireGeom`,w:l.width,h:l.height})}catch{}}let zo=0;function Bo(){if(!$||!m||typeof m.connectVideo!=`function`)return;let e=new MessageChannel;try{$.postMessage({type:`wireIn`,port:e.port1,gen:++zo,codecHint:xo,software:Ar,chromium:Zn,avcc:A()===`avcc`,fullRange:Fr},[e.port1]);let t=$;Te.then(e=>{if($===t)try{t.postMessage({type:`wireHints`,avcc:e===`avcc`})}catch{}}),m.connectVideo(e.port2)}catch(e){console.warn(`Could not connect the socket worker to the video worker:`,e)}Ro(),Vo(!0)}function Vo(e){Gs();let t=U===`jpeg`,n=qa&&co&&Eo,r=!!(m&&typeof m.setVideoDivert==`function`&&co&&!So&&(t?n:_o));if($)try{$.postMessage({type:`wireMode`,striped:t,codec:t?null:i(U)})}catch{}(r!==Co||t!==wo||e)&&(Co=r,wo=t,window.videoDivertOn=r,r||(window.videoStripeRows={}),m&&typeof m.setVideoDivert==`function`&&m.setVideoDivert(r,t?`present`:`receive`),r&&(t&&(Hs(),il()),Ro(),qo()))}let Ho=new Set;function Uo(){let e=no&&Eo?` in the video worker`:` on the page`;return typeof ImageDecoder<`u`?`ImageDecoder${e}`:typeof createImageBitmap==`function`?`createImageBitmap${e}`:``}function Wo(e){St=e,Ho.has(e)||(Ho.add(e),console.info(`[Selkies] video sink: ${e}`))}function Go(){if(Oo||Hr())return!1;if(co)return!0;if($)return!1;try{let e=URL.createObjectURL(new Blob([jo],{type:`text/javascript`}));return Do++,$=new Worker(e),URL.revokeObjectURL(e),Ui.open&&$.postMessage({type:`statsOpen`,open:!0}),go=0,Bo(),$.onerror=e=>{console.warn(`video worker error:`,e&&e.message),Ko()},$.onmessage=e=>{let t=e.data;if(t){if(t.ack)go>0&&go--;else if(t.type===`error`)Ko();else if(t.type===`presented`)fs&&Ds(),be=!0,no&&l&&(l.style.display=`none`);else if(t.type===`needKeyframe`)console.info(`[VideoWorker] keyframe requested: ${t.reason}`),xl();else if(t.type===`lostFrame`)yl(t.id);else if(t.type===`decodePace`)ti(t.fps);else if(t.type===`decoderError`)So=!0,vo=null,yo=0,bo=0,xo=null,Vo(),xl();else if(t.type===`decodeStats`)Ki(t);else if(t.type===`decodeFacts`)wi.format=t.format,wi.hardware=t.hardware,Wi();else if(t.type===`wireStats`)window.videoChunksReceived+=t.chunks,t.chunks>0&&(He=performance.now()),U===`jpeg`?ta+=t.presents||0:To+=t.frames,(t.presents||0)>0&&(Ve=performance.now()),t.lastId>=0&&(Ae=t.lastId,je=performance.now()),t.rows&&(window.videoStripeRows=t.rows),q&&t.chunks>0&&(Gt=performance.now()),!Ji&&t.gen===zo&&t.frames>0&&Fc(),Co&&(qo(),Ao());else if(t.type===`wireDims`)q&&t.w>0&&t.h>0&&(V!==t.w||H!==t.h)&&(V=t.w,H=t.h,console.log(`Shared mode: stream is ${V}x${H} (physical).`),Fs(V,H,!0));else if(t.type===`mode`){if(Eo=!!t.jpegDecode,t.mode===`vtg`&&t.track){if(!C){Ko();return}uo=`vtg`,po=t.track;try{C.srcObject=new MediaStream([t.track]),No()}catch(e){console.warn(`VTG srcObject failed:`,e),Ko();return}Wo(`VideoTrackGenerator in the video worker.`),_o=!0,co=!0,Do=0,Ro(),Vo()}else if(Ka&&rn(U)){Wo(`MediaStreamTrackGenerator on the page — this browser exposes no VideoTrackGenerator to a worker.`),Ko();return}else{if(uo=`canvas`,Wo(Ka?`OffscreenCanvas in the video worker for JPEG; full-frame video presents through the page MediaStreamTrackGenerator.`:`OffscreenCanvas in the video worker — this browser exposes no VideoTrackGenerator to a worker and no MediaStreamTrackGenerator on the page, so frames are composited rather than handed to a <video> element.`),!Ja){Ko();return}try{let e=Ja.transferControlToOffscreen();mo=!0,$.postMessage({canvas:e},[e])}catch(e){console.warn(`OffscreenCanvas transfer failed:`,e),Ko();return}_o=!Ka,co=!0,Do=0,Ro(),Vo()}}}},!1}catch(e){return console.warn(`video worker init failed, using main canvas:`,e),Ko(),!1}}function Ko(){let e=uo===`vtg`;Wo(Ka?`MediaStreamTrackGenerator on the page.`:`2D canvas on the page — no video worker sink.`);let t=mo;if(no=!1,co=!1,uo=null,_o=!1,Eo=!1,ko=0,Vo(),go=0,mo=!1,be=!1,Se++,vo=null,yo=0,bo=0,xo=null,$){try{$.terminate()}catch{}$=null}if(e){if(po){try{po.stop()}catch{}po=null}if(C){try{C.srcObject=null}catch{}C.style.display=`none`}}if(t&&Ja){let e=Ja.parentNode,t=document.createElement(`canvas`);t.id=Ja.id,t.style.display=`none`,e&&e.replaceChild(t,Ja),Ja=t}else Ja&&(Ja.style.display=`none`);l&&(l.style.display=`block`)}function qo(){let e=uo===`vtg`?C:Ja;if(!e)return!1;if(!no&&(no=!0,ho=null,be=!1,e!==C&&(T?$o():C&&(C.style.display=`none`)),e.style.display=`block`,e.style.objectFit=`fill`,uo===`vtg`)){if(No(),`requestVideoFrameCallback`in e&&typeof e.requestVideoFrameCallback==`function`){let t=++Se;e.requestVideoFrameCallback(()=>{t===Se&&no&&(be=!0,l&&(l.style.display=`none`))})}else be=!0}return l&&(be&&l.style.display!==`none`&&(l.style.display=`none`),(D||ho===null)&&(ho=l.style.cssText,e.style.cssText=ho,e.style.display=`block`,e.style.objectFit=`fill`,D=!1)),!0}function Jo(e){if(!Go()||!qo()||(Ao(),Oo))return!1;if(go>=3){try{e.close()}catch{}return Ui.open&&Ni.refused(),!0}try{$.postMessage({frame:e,at:Ui.open?Ri(e.timestamp):NaN},[e]),go++}catch{try{e.close()}catch{}return Ko(),!0}return!0}let Yo=-1/0,Xo=0;function Zo(e,t,n){let r=performance.now();if(r-Yo>=5e3){let i=Xo>0?` (+${Xo} suppressed)`:``;console.info(`[VideoWorker] decoder (re)configure: codec=${e} ${t}x${n}${vo?` (was ${vo} ${yo}x${bo})`:``}${i}`),Yo=r,Xo=0}else Xo++}function Qo(e,t,n,r,i,a,o,s){if(So||!Go()||!qo())return!1;let c=A()===`avcc`&&i.startsWith(`avc1`);if(i!==vo||n!==yo||r!==bo){if(c&&!e)return xl(),!0;Zo(i,n,r);let a=c?ne(new Uint8Array(t)):null;try{$.postMessage({type:`decoderConfig`,codec:i,codedWidth:n,codedHeight:r,software:Ar,description:a})}catch{return!1}vo=i,yo=n,bo=r,e||xl()}let l=c?re(new Uint8Array(t)).buffer:t;try{$.postMessage({type:`chunk`,key:e,data:l,timestamp:$s(),frameId:a,reference:o,at:s},[l])}catch{return!1}return Ji||Fc(),!0}function $o(){T&&(T=!1,ve=0,ye=!1,Se++,C&&(C.style.display=`none`),l&&(l.style.display=``),Io())}let es=(e,t,i,a)=>{let o=t&&r(e)&&t.byteLength?new Uint8Array(t):null;return ee(n(e),o,i,a,Gr,J,Zn)},ts=()=>{if(!l)return;if(D=!0,!vn){l.style.imageRendering!==`pixelated`&&(console.log(`Anti-aliasing disabled by setting. Forcing 'pixelated' rendering.`),l.style.imageRendering=`pixelated`,l.style.setProperty(`image-rendering`,`crisp-edges`,``));return}let e=window.devicePixelRatio||1;q||window.manual_resolution||Math.abs(cn()-e)>1e-6?l.style.imageRendering!==`auto`&&(console.log(`Smoothing enabled for manual resolution, high-DPR scaling, or shared mode.`),l.style.imageRendering=`auto`):l.style.imageRendering!==`pixelated`&&(console.log(`Setting canvas rendering to 'pixelated' for 1:1 display.`),l.style.imageRendering=`pixelated`,l.style.setProperty(`image-rendering`,`crisp-edges`,``))},ns=()=>{let e=document.createElement(`style`);e.textContent=`
body {
  font-family: sans-serif;
  margin: 0;
  padding: 0;
  overflow: hidden;
  background-color: #000;
  color: #fff;
}
#app {
  display: flex;
  flex-direction: column;
  height: calc(var(--vh, 1vh) * 100);
  width: 100%;
}
.video-container {
  flex-grow: 1;
  flex-shrink: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100%;
  width: 100%;
  position: relative;
  overflow: hidden;
}
.video-container video,
.video-container canvas,
.video-container #overlayInput {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
}
.video-container video {
  max-width: none;
  max-height: none;
  object-fit: contain;
  display: none;
}
.video-container #videoCanvas {
    z-index: 2;
    pointer-events: none;
    display: block;
}
.video-container #overlayInput {
    opacity: 0;
    z-index: 3;
    caret-color: transparent;
    background-color: transparent;
    color: transparent;
    pointer-events: auto;
    -webkit-user-select: none;
    border: none;
    outline: none;
    padding: 0;
    margin: 0;
}
.video-container #playButton {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 10;
}
.hidden {
  display: none !important;
}
.video-container .status-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  padding: 5px;
  background-color: rgba(0, 0, 0, 0.7);
  color: #fff;
  text-align: center;
  z-index: 5;
}
#playButton {
  padding: 15px 30px;
  font-size: 1.5em;
  cursor: pointer;
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 3px;
  backdrop-filter: blur(5px);
}
.video-container.shared-user-mode #overlayInput {
  cursor: default !important;
}
  `,document.head.appendChild(e)};async function rs(){for(let e of[`h264`,`h265`,`vp9`])De(e);let e=i(U);a(e)&&(await De(e)||Z(`video_fullcolor`,!1)&&(console.warn(`[Selkies] full color (4:4:4) is off: this browser decodes ${e} 4:2:0 only.`),J=!1,pa(`video_fullcolor`,!1)))}let is=!1;async function as(e){if(!J||is||q)return!1;let t=i(U);return!a(t)||_s(t)===!1||await De(t)||!J?!1:(console.warn(`[Selkies] full color (4:4:4) is off: this browser decodes ${t} 4:2:0 only.`),J=!1,pa(`video_fullcolor`,!1),Os(e),!0)}async function os(){let e=i(U);o(e)&&Z(`video_10bit`,!1)&&(!await Ne(e,!1)||J&&a(e)&&!await Ne(e,!0))&&(console.warn(`[Selkies] 10-bit is off: this browser shows no 10-bit ${e} picture.`),ii=!1,pa(`video_10bit`,!1))}let ss=!1;function cs(e=U){return di(e,gs,li,J)}async function ls(e){if(!ii||ss||q)return!1;let t=i(U),n=cs();return!o(t)||!n||await Ne(t,n.fullcolor)||!ii?!1:(console.warn(`[Selkies] 10-bit is off: this browser shows no 10-bit ${t} picture.`),ii=!1,pa(`video_10bit`,!1),Os(e),!0)}let us=e=>/^(avc1\.F4|hev1\.4\.|vp09\.01)/i.test(e),ds=null,fs=!1,ps=null,ms=!1,hs=null,gs=null;function _s(e){let t=gs&&gs[e];if(!t||!t.fullcolor)return null;let n=li||!t.hardware||t.hardware===`vaapi`&&t.fullcolor.hardware===!1&&t.fullcolor.software===!0,r=t.fullcolor[n?`software`:`hardware`];return typeof r==`boolean`?r:null}let vs=new Set,ys=[`h264enc`,`av1enc`,`vp8enc`,`h265enc`,`vp9enc`,`jpeg`],bs=[`av1enc`,`h265enc`,`vp9enc`,`h264enc`,`vp8enc`];function xs(e,t=U){e&&vs.add(e);let n=Array.isArray(hs)&&hs.length?hs:ys,r=ys.filter(e=>n.includes(e)),s=e=>rn(e)&&!!(gs&&(gs[i(e)]||{}).hardware),c=bs.filter(e=>r.includes(e)&&s(e));for(let e of[...c,...r.filter(e=>!s(e))]){if(e===t)continue;if(e===`jpeg`)return e;let n=i(e);if(!vs.has(n)&&j(e)&&!(is&&J&&a(n)&&_s(n)!==!1&&ke(n)===!1)){if(ss&&ii&&o(n)){let t=cs(e);if(t&&P(n,t.fullcolor)===!1)continue}return e}}return null}let Ss=e=>xs(i(e),e)||`jpeg`;function Cs(e,t){fs||ds||(ii&&!ss&&!q&&o(t)?ls(`no decoder for ${e}`).then(n=>{n||ws(e,t)}):ws(e,t))}function ws(e,t){if(!(fs||ds)){if(us(e)&&!is&&!q){if(!J)return;as(`no decoder for ${e}`).then(n=>{n||Ts(e,t)})}else Ts(e,t)}}function Ts(e,t){if(fs||ds)return;let n=!q&&!ms&&U!==`jpeg`?xs(t):null;n?(ds=n,console.warn(`This browser has no decoder for ${e}; switching to the ${n} encoder.`),U=n,Ea(n,`no decoder for ${e}`),So=!1,vo=null,yo=0,bo=0,xo=null,Vo(),Os(`no decoder for ${e}`)):(fs=!0,ps={encoder:U,fullcolor:J},console.error(`This session streams ${e}, which this browser cannot decode.`),X&&(X.textContent=`Error: This session streams ${xe(t)} video, which this browser cannot decode.`,X.classList.remove(`hidden`)))}function Es(e,t){ms=!!(t&&(t.locked||Array.isArray(t.allowed)&&t.allowed.length===1)),hs=t&&Array.isArray(t.allowed)?t.allowed.slice():null,ds&&=(e!==ds&&(ms=!0),null),j(e)?fs&&(e!==ps.encoder||J!==ps.fullcolor)&&Ds():Cs(e,i(e))}function Ds(){fs=!1,X&&X.classList.add(`hidden`)}function Os(e,t=null){if(!q&&oo){if(m&&m.readyState===WebSocket.OPEN){let n=Ms();t&&t.length>0&&(n.picked=t);let r=`SETTINGS,${JSON.stringify(n)}`;m.send(r),console.log(`[websockets] Sent full settings update. Reason: ${e}`)}else console.warn(`[websockets] Cannot send full settings update. Reason: ${e}. WebSocket not open.`)}}oi(e=>{Os(`color scheme ${e}`)}),so.then(e=>{e&&oo&&!q&&m&&m.readyState===WebSocket.OPEN&&m.send(`SETTINGS,${JSON.stringify({keyboardLayout:e})}`)});function ks(e){let n=ge(`videoCanvas`,`canvas`),r=null;for(let e of[`videoCanvas`,`videoStream`,`videoWorkerCanvas`]){let t=document.getElementById(e),n=t&&t.getBoundingClientRect?t.getBoundingClientRect():null;if(n&&n.width>0){r=[n.width,n.height];break}}let i=(t||{})[I];return Rn({stream:n&&n.width>0?[n.width,n.height]:null,css:r,realized:i?[i.w,i.h]:null,density:e})}function As(){return Pa(window.localStorage.getItem(fa(`framerate`)),Jr?Jr.rate():null,Kr)}function js(e){let t=As();t!==null&&t!==Yr&&(Gr=t,Os(e))}function Ms(){let e={},t=cn();un=t;let n=e=>{let t=`${Tr}_${e}`;return I===`display2`&&ht.includes(e)&&(t=`${t}_${I}`),t},r=e=>window.localStorage.getItem(n(e))!==null&&(!pt.includes(e)||mt.has(e)||window.localStorage.getItem(`${n(e)}_explicit_choice`)===`true`),i=[[`video_crf`,()=>la(`video_crf`,25)],[`encoder`,()=>ga(`encoder`,`h264enc`)],[`manual_resolution`,()=>Z(`manual_resolution`,!1)],[`audio_bitrate`,()=>la(`audio_bitrate`,32e4)],[`video_fullcolor`,()=>Z(`video_fullcolor`,!1)],[`video_10bit`,()=>Z(`video_10bit`,!1)],[`video_streaming_mode`,()=>Z(`video_streaming_mode`,!1)],[`jpeg_quality`,()=>la(`jpeg_quality`,60)],[`paint_over_jpeg_quality`,()=>la(`paint_over_jpeg_quality`,90)],[`use_cpu`,()=>Z(`use_cpu`,!1)],[`cpu_encode_threading`,()=>Z(`cpu_encode_threading`,!0)],[`video_paintover_crf`,()=>la(`video_paintover_crf`,18)],[`video_paintover_burst_frames`,()=>la(`video_paintover_burst_frames`,5)],[`use_paint_over_quality`,()=>Z(`use_paint_over_quality`,!0)],[`enable_binary_clipboard`,()=>Z(`enable_binary_clipboard`,!1)],[`rate_control_mode`,()=>ga(`rate_control_mode`,`cbr`)],[`video_bitrate`,()=>la(`video_bitrate`,8e3)],[`force_aligned_resolution`,()=>Z(`force_aligned_resolution`,!1)]];for(let[t,n]of i)r(t)&&(e[t]=n());if(e.encoder!==void 0&&Ta()&&(e.encoderFallback=!0),Yr=As(),Yr!==null&&(e.framerate=Yr),e.scaling_dpi=hn(),ao&&(e.keyboardLayout=ao),e.color_scheme=ri(),window.manual_resolution&&V!=null&&H!=null)e.manual_resolution=!0,e.manual_width=Q(V),e.manual_height=Q(H);else{let n=document.querySelector(`.video-container`),r=n?n.getBoundingClientRect():{width:window.innerWidth,height:window.innerHeight};e.manual_resolution=!1;let[i,a]=Ln(Q(r.width*t),Q(r.height*t)).map(Q);e.initialClientWidth=i,e.initialClientHeight=a}e.useCssScaling=an,e.displayId=I,e.tabId=Be();let a=We(I);return a!==null&&(e.ccStartKbps=a),e.displayScale=ks(t),I===`display2`&&(e.displayPosition=ft),e.audioRedundancy=!0,e}function Ns(e,t){if(q){console.log(`Shared mode: Resolution sending to server is blocked.`);return}let n,r,i=1;window.manual_resolution?(n=Q(e),r=Q(t)):(i=cn(),ln=i,window.webrtcInput&&window.webrtcInput.setStreamDensity&&window.webrtcInput.setStreamDensity(i),n=Q(e*i),r=Q(t*i),un>0&&Math.abs(i-un)>1e-6&&setTimeout(()=>Os(`stream density`),0));let a=n>4080||r>4080;a&&([n,r]=Ln(n,r).map(Q)),W=window.manual_resolution||a?null:[n,r,e,t];let o=`${n}x${r}`;console.log(`Sending resolution to server: ${o}, DisplayID: ${I}, Manual Mode: ${window.manual_resolution}, Pixel Ratio Used: ${i}, useCssScaling: ${an}`),m&&m.readyState===WebSocket.OPEN?m.send(`r,${o},${I}`):console.warn(`Cannot send resolution via WebSocket: Connection not open.`)}function Ps(){if(!l)return;let e=null,t=!1,n=!1;if(T&&C?(e=C,t=ye,n=!0):no&&(e=uo===`vtg`?C:Ja,t=be),!e)return;let r=l.style.cssText;e.style.cssText=r,e.style.display=`block`,e.style.objectFit=`fill`,n?_e=r:ho=r,D=!1,t&&(l.style.display=`none`)}function Fs(e,t,n){if(!l||!l.parentElement){console.error(`Cannot apply manual canvas style: Canvas or parent container not found.`);return}if(e<=0||t<=0){console.warn(`Cannot apply manual canvas style: Invalid target dimensions ${e}x${t}`);return}D=!0,fc={};let r=q||window.manual_resolution?1:cn(),i=Q(e*r),a=Q(t*r);(l.width!==i||l.height!==a)&&(l.width=i,l.height=a,console.log(`Canvas internal buffer set to: ${i}x${a}`),Ro());let o=l.parentElement,s=o.clientWidth,c=o.clientHeight,u,d,f,p;if(n){let n=e/t,r=s/c,o,m;n>r?(o=s,m=s/n):(m=c,o=c*n);let h=(c-m)/2,g=(s-o)/2;u=`${o}px`,d=`${m}px`,f=`${h}px`,p=`${g}px`,l.style.position=`absolute`,l.style.width=u,l.style.height=d,l.style.top=f,l.style.left=p,l.style.objectFit=`contain`,console.log(`Applied manual style (Scaled): CSS ${o.toFixed(2)}x${m.toFixed(2)}, Buffer ${i}x${a}, Pos ${g.toFixed(2)},${h.toFixed(2)}`)}else{let n=window.devicePixelRatio||1,r=e/n,o=t/n;u=`${r}px`,d=`${o}px`;let m=(c-o)/2,h=(s-r)/2;f=`${m}px`,p=`${h}px`,l.style.position=`absolute`,l.style.width=u,l.style.height=d,l.style.top=f,l.style.left=p,l.style.objectFit=`fill`,console.log(`Applied manual style (Exact): CSS ${r.toFixed(2)}x${o.toFixed(2)}, Buffer ${i}x${a}, Pos ${h.toFixed(2)},${m.toFixed(2)}`)}l.style.display=`block`,ts(),Ps();let m=document.getElementById(`overlayInput`);m&&(m.style.position=`absolute`,m.style.width=u,m.style.height=d,m.style.top=f,m.style.left=p),window.webrtcInput&&typeof window.webrtcInput.resize==`function`&&window.webrtcInput.resize()}function Is(e,t){if(!l)return;if(e<=0||t<=0){console.warn(`Cannot reset canvas style: Invalid stream dimensions ${e}x${t}`);return}fc={},D=!0;let n=cn(),r=Q(e*n),i=Q(t*n);(l.width!==r||l.height!==i)&&(l.width=r,l.height=i,console.log(`Canvas internal buffer reset to: ${r}x${i}`),Ro());let a=`${e}px`,o=`${t}px`;l.style.width=a,l.style.height=o;let s=document.getElementById(`overlayInput`);s&&(s.style.width=a,s.style.height=o,s.style.position=`absolute`);let c=l.parentElement;if(c){let n=c.clientWidth,a=c.clientHeight,o=Math.floor((n-e)/2),u=Math.floor((a-t)/2);l.style.position=`absolute`,l.style.top=`${u}px`,l.style.left=`${o}px`,s&&(s.style.top=`${u}px`,s.style.left=`${o}px`),console.log(`Reset canvas CSS to ${e}px x ${t}px, Pos ${o},${u}, object-fit: fill. Buffer: ${r}x${i}`)}else l.style.position=`absolute`,l.style.top=`0px`,l.style.left=`0px`,s&&(s.style.top=`0px`,s.style.left=`0px`),console.log(`Reset canvas CSS to ${e}px x ${t}px, Pos 0,0 (no parent metrics), object-fit: fill. Buffer: ${r}x${i}`);l.style.objectFit=`fill`,l.style.display=`block`,ts(),Ps(),window.webrtcInput&&typeof window.webrtcInput.resize==`function`&&window.webrtcInput.resize()}function Ls(){Rs&&(console.log(`Switching to Auto Mode: Removing direct manual local scaling listener.`),window.removeEventListener(`resize`,Rs)),Yt?(console.log(`Switching to Auto Mode: Adding original (auto) debounced resize listener.`),window.removeEventListener(`resize`,Yt),window.addEventListener(`resize`,Yt),typeof Xt==`function`?(console.log(`Triggering immediate auto-resize calculation for auto mode.`),Xt()):console.warn(`handleResizeUI function not directly callable from enableAutoResize. Auto-resize will occur on next event.`)):console.warn(`Cannot enable auto-resize: originalWindowResizeHandler not found.`)}let Rs=()=>{window.manual_resolution&&!q&&V!=null&&H!=null&&V>0&&H>0&&Fs(V,H,Qi)};function zs(){Yt&&(console.log(`Switching to Manual Mode Local Scaling: Removing original (auto) resize listener.`),window.removeEventListener(`resize`,Yt)),console.log(`Switching to Manual Mode Local Scaling: Adding direct manual scaling listener.`),window.removeEventListener(`resize`,Rs),window.addEventListener(`resize`,Rs),window.manual_resolution&&!q&&V!=null&&H!=null&&V>0&&H>0&&(console.log(`Applying current manual canvas style after enabling direct manual resize handler.`),Fs(V,H,Qi))}function Bs(){if(!q)return;let e=document.querySelector(`.video-container`);e&&(e.classList.add(`shared-user-mode`),console.log(`Shared mode: Added 'shared-user-mode' class to video container.`));let t=ge(`globalFileInput`,`input`);t&&(t.disabled=!0,console.log(`Shared mode: Disabled globalFileInput.`))}let Vs=()=>{ns(),Gn(),window.addEventListener(`resize`,Gn),window.addEventListener(`requestFileUpload`,xc);let e=document.getElementById(`app`);if(!e){console.error(`FATAL: Could not find #app element.`);return}let t=document.createElement(`div`);t.className=`video-container`,X=document.createElement(`div`),X.id=`status-display`,X.className=`status-bar`,X.textContent=`Connecting...`,t.appendChild(X),sa=document.createElement(`input`),sa.type=`search`,sa.readOnly=!1,sa.autocomplete=`off`,sa.inputMode=`none`,sa.virtualKeyboardPolicy=`manual`,sa.setAttribute(`autocorrect`,`off`),sa.setAttribute(`autocapitalize`,`off`),sa.setAttribute(`spellcheck`,`false`),sa.id=`overlayInput`,t.appendChild(sa),l=ge(`videoCanvas`,`canvas`),l||(l=document.createElement(`canvas`),l.id=`videoCanvas`),t.appendChild(l);let n=_r.get(`offscreen_worker`),r=n===null?Z(`offscreen_worker`,!0):n.toLowerCase()===`true`;qa=r,to=r,!qa&&Ka?Wo(`MediaStreamTrackGenerator on the page.`):qa||Wo(`2D canvas on the page — `+(r?`no MediaStreamTrackGenerator in this browser and no video worker.`:`the video worker is disabled (offscreen_worker=false).`)+` Every frame is drawn by hand, which costs more CPU than a <video> sink.`),(Ka||qa)&&(C=ge(`videoStream`,`video`),C||(C=document.createElement(`video`),C.id=`videoStream`,C.autoplay=!0,C.muted=!0,C.playsInline=!0,C.disableRemotePlayback=!0),C.style.display=`none`,t.appendChild(C));for(let e of[`pointerdown`,`pointerup`,`touchend`,`keydown`,`click`])window.addEventListener(e,Po,{capture:!0,passive:!0});qa&&(Ja=ge(`videoWorkerCanvas`,`canvas`),Ja||(Ja=document.createElement(`canvas`),Ja.id=`videoWorkerCanvas`),Ja.style.display=`none`,t.appendChild(Ja)),qa&&Go(),q?((!V||V<=0||!H||H<=0)&&(V=1280,H=720),Fs(V,H,!0),window.addEventListener(`resize`,()=>{q&&V&&H&&V>0&&H>0&&Fs(V,H,!0)}),console.log(`Initialized UI in Shared Mode: Canvas buffer target ${V}x${H} (logical), will scale to fit viewport.`)):window.manual_resolution&&V!=null&&H!=null&&V>0&&H>0?(Fs(V,H,Qi),zs(),console.log(`Initialized UI in Manual Resolution Mode: ${V}x${H} (logical), ScaleLocally: ${Qi}`)):(Is(1024,768),console.log(`Initialized UI in Auto Resolution Mode (defaulting to 1024x768 logical for now)`)),u=l.getContext(`2d`,{desynchronized:!0}),u||console.error(`Failed to get 2D rendering context`),oa=document.createElement(`button`),oa.id=`playButton`,oa.textContent=`Play Stream`,t.appendChild(oa),oa.classList.add(`hidden`),X.classList.remove(`hidden`);let i=document.createElement(`div`);i.id=`dev-sidebar`;let a=document.createElement(`input`);a.type=`file`,a.id=`globalFileInput`,a.multiple=!0,a.style.display=`none`,document.body.appendChild(a),a.addEventListener(`change`,Sc),ji(),e.appendChild(t),Ga(),oa.addEventListener(`click`,Wa),q&&Bs()};function Hs(){console.log(`Clearing all VNC stripe decoders.`);for(let e in en)if(Object.prototype.hasOwnProperty.call(en,e)){let t=en[e];if(t.decoder&&t.decoder.state!==`closed`)try{t.decoder.close(),console.log(`Closed VNC stripe decoder for Y=${e}`)}catch(t){console.error(`Error closing VNC stripe decoder for Y=${e}:`,t)}}en={},tn={},console.log(`All VNC stripe decoders and metadata cleared.`)}function Us(e,t){if(_o&&!So&&rn(U)){let n=performance.now(),r=tn[t],i=r&&n-r.last<=1e4?r.count+1:1;if(tn[t]={count:i,last:n},i<=12){console.warn(`stripe decoder error on Y=${t} (worker path healthy; soft ${i}/12):`,e&&e.name);let n=en[t];if(n){try{n.decoder.close()}catch{}delete en[t]}xl();return}}Cl(e,`stripe_decoder_Y=${t}`)}function Ws(e){let t=en[e];if(t&&t.decoder.state===`configured`&&t.pendingChunks)for(console.log(`Processing ${t.pendingChunks.length} pending chunks for stripe Y=${e}`);t.pendingChunks.length>0;){let n=t.pendingChunks.shift(),r=new EncodedVideoChunk({type:n.type,timestamp:n.timestamp,data:n.data});try{t.decoder.decode(r)}catch(t){console.error(`Error decoding pending chunk for stripe Y=${e}:`,t,r)}}}let Gs=()=>{},Ks=null,qs=null,Js=null,Ys=!1,Xs=null,Zs=0,Qs=Qa(),$s=$a(),ec=eo();function tc(){return l?(Ks||(Ks=document.createElement(`canvas`),qs=Ks.getContext(`2d`,{desynchronized:!0})),(Ks.width!==l.width||Ks.height!==l.height)&&(Ks.width=l.width,Ks.height=l.height,Js=null,Ys=!1),qs):null}let nc=null,rc=!1,ic=0,ac=0;function oc(){if(nc){try{nc.terminate()}catch{}nc=null}rc=!1,ic=0,ac=0}function sc(){if(nc)return!0;if(!to||typeof Worker>`u`||typeof OffscreenCanvas>`u`||typeof createImageBitmap!=`function`||Hr())return!1;try{let e=URL.createObjectURL(new Blob([`
let back = null, bctx = null;
function ensureBack(w, h) {
  if (!back || back.width !== w || back.height !== h) {
    back = new OffscreenCanvas(w, h);
    bctx = back.getContext('2d', { desynchronized: true, alpha: false });
  }
}
self.onmessage = (e) => {
  const m = e.data;
  if (m.type === 'resize') { ensureBack(m.width, m.height); return; }
  if (m.type === 'stripe') {
    if (bctx) { try { bctx.drawImage(m.frame, 0, m.yPos); } catch (err) {} }
    try { m.frame.close(); } catch (err) {}
    return;
  }
  if (m.type === 'commit') {
    if (!back) return;
    createImageBitmap(back).then((bitmap) => { self.postMessage({ type: 'frame', bitmap: bitmap, at: m.at }, [bitmap]); }).catch(() => {});
    return;
  }
};
`],{type:`text/javascript`}));nc=new Worker(e),URL.revokeObjectURL(e)}catch{return nc=null,!1}return console.info(`[Selkies] JPEG stripes: compositing on an OffscreenCanvas in a worker.`),nc.onerror=()=>oc(),nc.onmessage=e=>{let t=e.data;if(t&&t.type===`frame`){if(u&&l&&l.width>0&&l.height>0){try{u.drawImage(t.bitmap,0,0)}catch{}Ui.open&&Ni.drawn(t.at)}try{t.bitmap.close()}catch{}}},ic=0,ac=0,!0}function cc(){return sc()?(rc=!0,l.width>0&&l.height>0&&(ic!==l.width||ac!==l.height)&&(nc.postMessage({type:`resize`,width:l.width,height:l.height}),ic=l.width,ac=l.height,Js=null,Ys=!1)):(rc=!1,tc()),!!(l&&l.width>0&&l.height>0)}function lc(e,t){if(rc&&nc)try{nc.postMessage({type:`stripe`,frame:e,yPos:t},[e]);return}catch{}else if(qs)try{qs.drawImage(e,0,t)}catch{}try{e.close()}catch{}}function uc(){ta++,Ve=performance.now(),Xs=Js,Zs=performance.now();let e=dc>0?dc:NaN;if(dc=-1/0,rc&&nc)try{nc.postMessage({type:`commit`,at:e})}catch{}else u&&l.width>0&&l.height>0&&(u.drawImage(Ks,0,0),Ui.open&&Ni.drawn(e))}let dc=-1/0,fc={};function pc(){Bt!==null&&(clearTimeout(Bt),Bt=null),Vt=0}function mc(){if(q)return;let e=window.videoChunksReceived;xl(),setTimeout(()=>{if(!(document.hidden||window.videoChunksReceived!==e)&&k&&m&&m.readyState===WebSocket.OPEN){console.warn(`No video since the tab came back; restarting the stream.`);try{m.send(`START_VIDEO`)}catch{return}gc()}},2500)}function hc(){if(Bt=null,document.hidden)Vt=0;else if(!m||m.readyState!==WebSocket.OPEN)Vt=0;else if(Vt++,Vt<=3){console.warn(`No video after START_VIDEO; resend attempt ${Vt}/3.`);try{m.send(`START_VIDEO`)}catch{}Bt=setTimeout(hc,Ht)}else{console.warn(`START_VIDEO watchdog exhausted; forcing websocket reconnect.`),Vt=0;try{m.close()}catch{}}}function gc(){Bt!==null&&clearTimeout(Bt),Vt=0,Bt=setTimeout(hc,Ht)}function _c(){Ut!==null&&(clearInterval(Ut),Ut=null),Kt=0,qt=0}function vc(){q&&Ut===null&&(Gt=performance.now(),Kt=0,qt=0,Ut=setInterval(()=>{if(document.hidden||Sr||xr!==`ready`){Gt=performance.now();return}if(!m||m.readyState!==WebSocket.OPEN)return;let e=performance.now(),t=e-Gt;if(t<Jt||e<qt)return;Kt++;let n=Math.min(Jt*2**(Kt-1),3e4);qt=e+n,console.warn(`Shared mode: no video chunk for ${Math.round(t)}ms; resending START_VIDEO (attempt ${Kt}, next retry in ${n}ms).`);try{m.send(`START_VIDEO`)}catch{}},1e3))}function yc(e,t){if(fs&&Ds(),Y.format=t.format,Ui.open&&Bi(t),!rn(U)||(Qr.decoded(),document.hidden||h===`websockets`&&!q&&!k)){try{t.close()}catch{}return}let n=en[e];if(n&&(t=ec(t,n.width,n.height)),!(Ka&&Lo(t))&&!(qa&&Jo(t))){l&&u&&l.width>0&&l.height>0&&(u.drawImage(t,0,0),Ui.open&&Ni.drawn(Ri(t.timestamp)));try{t.close()}catch{}}Ve=performance.now(),Ji||Fc()}let bc=Cr({canUpload:()=>!q}),xc=bc.handleRequestFileUpload,Sc=bc.handleFileInputChange,Cc=bc.handleDragOver,wc=bc.handleDrop,Tc=async()=>{if(nn===null){if(`wakeLock`in navigator)try{nn=await navigator.wakeLock.request(`screen`),nn.addEventListener(`release`,()=>{console.log(`Screen Wake Lock was released automatically.`),nn=null}),console.log(`Screen Wake Lock is active.`)}catch(e){console.warn(`Could not acquire Wake Lock: ${String(pe(e))}, ${String(ue(e))}`)}else console.warn(`Wake Lock API is not supported by this browser.`)}},Ec=()=>{Tc()},Dc=e=>{e.preventDefault()},Oc=async()=>{nn!==null&&(await nn.release(),nn=null)};function kc(e,t){let n;return function(...r){clearTimeout(n),n=setTimeout(()=>{e.apply(this,r)},t)}}function Ac(){X&&X.classList.add(`hidden`),oa&&oa.classList.add(`hidden`)}function jc(e){if(!Rt||typeof e!=`string`)return!1;let t=performance.now();if(t-Rt>zt)return!1;if(e.startsWith(`kh,`)||e.startsWith(`js,h`))return!0;let n=Lt[Lt.length-1];if(n&&(e.startsWith(`m,`)||e.startsWith(`m2,`))){let r=n.message.split(`,`),i=e.split(`,`);if(r[0]===i[0]&&r[3]===i[3]&&r[4]===i[4]&&!(Number(i[3])&248))return i[0]===`m2`&&(i[1]=String(Number(r[1])+Number(i[1])),i[2]=String(Number(r[2])+Number(i[2]))),n.message=i.join(`,`),n.at=t,!0}return Lt.push({message:e,at:t}),!0}function Mc(){let e=Lt;Lt=[],Rt=0;let t=performance.now();for(let{message:n,at:r}of e)t-r>zt&&!n.startsWith(`ku,`)||m.send(n)}function Nc(){Nt=!1,Ft!==null&&clearTimeout(Ft),Ft=null}function Pc(){let e=It;It=null,e&&!q&&(e.toggled.has(`video`)&&!e.video&&m&&m.readyState===WebSocket.OPEN&&m.send(`STOP_VIDEO`),e.microphone&&fl(),e.webcam&&hl())}let Fc=()=>{Ji||Nt&&!Pt||(Ji=!0,Nc(),Ac(),console.log(`Stream started (UI elements hidden).`))},Ic=()=>{if(Xi){console.log(`Input already initialized. Skipping.`);return}let e=$t(_);e!==void 0&&(mr=e,console.log(`Input Initialization: Applying server-provided slot ${_}. Gamepad will target index ${mr}.`)),Xi=!0,console.log(`Initializing Input system...`);let n,r=e=>{jc(e)||(m&&m.readyState===WebSocket.OPEN?m.send(e):console.warn(`initializeInput: WebSocket not open, cannot send input message:`,e))};if(!sa){console.error(`initializeInput: overlayInput element not found. Cannot initialize input handling.`),Xi=!1;return}if(n=new Cn(sa,r,q,mr,an,_),n.displayId=I,n.setFingerScroll(sn),n.motionBacklog=()=>m?m.bufferedAmount:0,n.setShortcutsEnabled(Un),n.onmenuhotkey=()=>{window.postMessage({type:`toggleDashboard`},window.location.origin)},n.ongamepadhotkey=()=>{window.postMessage({type:`toggleTouchGamepad`},window.location.origin)},n.gamingMode=Ra,n.ongamingmode=e=>{Ra=e,window.postMessage({type:`gamingModeUpdate`,active:e},window.location.origin)},n.onnotice=(e,t)=>{window.postMessage({type:`fileUpload`,payload:{status:`warning`,fileName:e,message:t,code:e}},window.location.origin)},n.getWindowResolution=()=>{let e=document.querySelector(`.video-container`);if(!e)return console.warn(`initializeInput: .video-container not found, using window inner dimensions for resolution calculation.`),[window.innerWidth,window.innerHeight];let t=e.getBoundingClientRect();return[t.width,t.height]},n.ongamepadconnected=e=>{console.log(`Client: Gamepad "${e}" connected. isSharedMode: ${q}, isGamepadEnabled (global toggle): ${Oe}`);let t=n.gamepadManager;t?q?(t.enable(),console.log(`Shared mode: Gamepad connected, ensuring its GamepadManager is active for polling.`)):Oe?(t.enable(),console.log(`Primary mode: Gamepad connected, master gamepad toggle is ON. Ensuring its GamepadManager is active.`)):(t.disable(),console.log(`Primary mode: Gamepad connected, but master gamepad toggle is OFF. Disabling its GamepadManager.`)):console.warn(`Client: gamepadManager not found in ongamepadconnected. Cannot control its polling state.`)},n.ongamepaddisconnected=()=>{console.log(`Gamepad disconnected.`)},n.attach(),g===`viewer`){let e=_===null?`(no slot)`:`(gamepad-only slot ${_})`;console.log(`Role is 'viewer' ${e}. Detaching context to disable mouse/keyboard/touch.`),n.detach_context()}window.webrtcInput=n,n.setDisplayLayouts(t,I),wn(),En(),Nn(),Hn(),Dn(),jn(),sa&&(sa.addEventListener(`pointerdown`,Ec),sa.addEventListener(`contextmenu`,Dc));let i=()=>{if(!Qe)return;if(q){console.log(`Shared mode: handleResizeUI (auto-resize logic) skipped.`),V&&H&&V>0&&H>0&&Fs(V,H,!0);return}if(window.manual_resolution){console.log(`handleResizeUI: Auto-resize skipped, manual resolution mode is active.`);return}if(window.enable_resize===!1&&I!==`display2`){console.log(`handleResizeUI: Auto-resize skipped, dynamic resizing is disabled.`);return}console.log(`handleResizeUI: Auto-resize triggered (e.g., by window resize event).`);let e=n.getWindowResolution(),t=Q(e[0]),r=Q(e[1]),i=cn();ln=i,n&&n.setStreamDensity&&n.setStreamDensity(i),(t*i>4080||r*i>4080)&&([t,r]=Ln(t,r,In/i).map(Q)),t<=0||r<=0?console.warn(`handleResizeUI: Calculated invalid dimensions (${t}x${r}). Skipping resize send.`):(Hs(),window.streamResolutionDiverged=!1,Ns(t,r),Is(t,r))};if(Xt=i,Yt=kc(()=>{_n(),i()},500),(()=>{let e=null,t=()=>{_n(),typeof Xt==`function`&&Xt(),n()},n=()=>{if(e)try{e.removeEventListener(`change`,t)}catch{}let n=window.devicePixelRatio||1;e=window.matchMedia(`(resolution: ${n}dppx)`),e.addEventListener(`change`,t,{once:!0})};n(),setInterval(()=>{(window.devicePixelRatio||1)!==gn&&t()},1e3)})(),q)console.log(`Shared mode: Auto-resize event listener (originalWindowResizeHandler) NOT attached.`);else if(window.manual_resolution)console.log(`initializeInput: Manual resolution mode active. Initial resolution already sent by onopen.`),V!=null&&H!=null&&V>0&&H>0?zs():console.warn(`initializeInput: Manual mode is set, but manual_width/Height are invalid. Canvas might not display correctly.`);else{console.log(`initializeInput: Auto-resolution mode. Attaching 'resize' event listener for subsequent changes.`),window.addEventListener(`resize`,Yt);let e=document.querySelector(`.video-container`),t,n;if(e){let r=e.getBoundingClientRect();t=Q(r.width),n=Q(r.height)}else t=Q(window.innerWidth),n=Q(window.innerHeight);(t<=0||n<=0)&&(console.warn(`initializeInput: Current auto-calculated dimensions are invalid (${t}x${n}). Defaulting canvas style to 1024x768 (logical) for initial setup. The resolution sent by onopen should prevail on the server.`),t=1024,n=768),Is(t,n),console.log(`initializeInput: Canvas style reset to reflect current auto-dimensions: ${t}x${n} (logical). Initial resolution was already sent by onopen.`)}sa&&!q?(sa.addEventListener(`dragover`,Cc),sa.addEventListener(`drop`,wc)):sa&&q?console.log(`Shared mode: Drag/drop file upload listeners NOT attached to overlayInput.`):console.warn(`initializeInput: overlayInput not found, cannot attach drag/drop listeners.`),console.log(`Input system initialized.`)},Lc=null;function Rc(){if(Lc){try{Lc.element.pause()}catch{}Lc.element.srcObject=null,Lc=null}}async function zc(){let e=wt&&wt!=="default";if(!(typeof AudioContext<`u`&&`setSinkId`in AudioContext.prototype)){if(Lc&&Lc.context!==y&&Rc(),!y||!de)return;if(!e){Lc&&(de.disconnect(),de.connect(y.destination),Rc());return}if(typeof HTMLMediaElement>`u`||!(`setSinkId`in HTMLMediaElement.prototype)){console.warn(`Browser does not support setSinkId, cannot apply output device preference.`);return}try{if(!Lc){let e=y.createMediaStreamDestination();try{e.channelCount=ol()}catch{}let t=new Audio;t.srcObject=e.stream,Lc={context:y,destination:e,element:t}}await Lc.element.setSinkId(wt),de.disconnect(),de.connect(Lc.destination),await Lc.element.play(),console.log(`Playback output set to device: ${wt} (through a media element)`)}catch(e){console.error(`Error routing playback to output device (ID: ${wt}): ${String(pe(e))}`,e),y&&de&&(de.disconnect(),de.connect(y.destination)),Rc()}}else if(!e)console.log(`No preferred output device set, using default.`);else if(y){if(y.state===`running`)try{await y.setSinkId(wt),console.log(`Playback AudioContext output set to device: ${wt}`)}catch(e){console.error(`Error setting sinkId on Playback AudioContext (ID: ${wt}): ${String(pe(e))}`,e)}else console.warn(`Playback AudioContext not running (state: ${y.state}), cannot set sinkId yet.`)}else console.log(`Playback AudioContext doesn't exist yet, sinkId will be applied on initialization.`)}window.addEventListener(`message`,Uc,!1);function Bc(){let e=window.webrtcInput&&window.webrtcInput.gamepadManager;e?q||Oe?(e.enable(),console.log(q?`Shared mode: GamepadManager polling stays active.`:`Gamepad toggle ON. Enabling GamepadManager polling.`)):(e.disable(),console.log(`Gamepad toggle OFF. Disabling GamepadManager polling.`)):console.warn(`Client: window.webrtcInput.gamepadManager not found; cannot apply the gamepad toggle.`)}function Vc(e){if(q||I!==`primary`)return;let t=t=>e&&e[t]||null,n=(e,n)=>{let r=t(e);return r&&typeof r.value==`boolean`?r.value:n},r=e=>{let n=t(e);return!!(n&&n.value===!1&&n.locked)},i=e=>!nt.has(e),a=!1;i(`video`)&&!n(`video_on_start`,!0)&&k&&(k=!1,Ac(),window.postMessage({type:`pipelineStatusUpdate`,video:!1},window.location.origin),a=!0);let o=n(`audio_enabled`,!0)===!1;i(`audio`)&&(!n(`audio_on_start`,!0)||Hr())&&!o&&M&&(M=!1,window.postMessage({type:`pipelineStatusUpdate`,audio:!1},window.location.origin),s&&s.postMessage({type:`updatePipelineStatus`,data:{isActive:!1}}),m&&m.setAudioActive&&m.setAudioActive(!1),a=!0),i(`microphone`)&&!n(`microphone_on_demand`,!1)&&n(`microphone_on_start`,!1)&&ot&&!r(`microphone_enabled`)&&fl(),i(`webcam`)&&!n(`webcam_on_demand`,!1)&&n(`webcam_on_start`,!1)&&st&&!r(`webcam_enabled`)&&hl();let c=window.localStorage.getItem(`${Tr}_isGamepadEnabled`)!==null;if(i(`gamepad`)&&!c){let e=n(`gamepad_on_start`,!0);Oe!==e&&(Oe=e,Bc(),a=!0)}a&&Hc()}function Hc(){let e={type:`sidebarButtonStatusUpdate`,video:k,audio:M,microphone:Ee,webcam:N,gamepad:Oe};console.log(`Posting sidebarButtonStatusUpdate:`,e),window.postMessage(e,window.location.origin)}function Uc(e){if(e.origin!==window.location.origin){console.warn(`Received message from unexpected origin: ${e.origin}. Expected ${window.location.origin}. Ignoring.`);return}let t=e.data;if(typeof t!=`object`||!t)console.warn(`Received non-object message via window.postMessage:`,t);else if(!t.type)console.warn(`Received message without a type property:`,t);else switch(t.type){case`setVolume`:typeof t.value==`number`&&de&&(me=Math.max(0,Math.min(1,t.value)),de.gain.setValueAtTime(me,y.currentTime));break;case`setMute`:typeof t.value==`boolean`&&de&&(t.value===!0?de.gain.setValueAtTime(0,y.currentTime):de.gain.setValueAtTime(me,y.currentTime));break;case`sidebarVisibilityChanged`:break;case`statsOpen`:Ui.setOpen(t.open);break;case`setScaleLocally`:if(q){console.log(`Shared mode: setScaleLocally message ignored (forced true behavior).`);break}typeof t.value==`boolean`?(Qi=t.value,pa(`scaleLocallyManual`,Qi),console.log(`Set scaleLocallyManual to ${Qi} and persisted.`),window.manual_resolution&&V!==null&&H!==null&&(console.log(`Applying new scaling style in manual mode.`),Fs(V,H,Qi))):console.warn(`Invalid value received for setScaleLocally:`,t.value);break;case`setSynth`:window.webrtcInput&&typeof window.webrtcInput.setSynth==`function`&&window.webrtcInput.setSynth(t.value===!0);break;case`showVirtualKeyboard`:if(q){console.log(`Shared mode: showVirtualKeyboard message ignored.`);break}Mi(document.getElementById(`overlayInput`))||console.error(`Could not find #keyboard-input-assist element to focus.`);break;case`setUseCssScaling`:if(typeof t.value==`boolean`){let e=an!==t.value;if(an=t.value,t.persist!==!1&&pa(`useCssScaling`,an),console.log(`Set useCssScaling to ${an}${t.persist===!1?`.`:` and persisted.`}`),window.webrtcInput&&typeof window.webrtcInput.updateCssScaling==`function`&&window.webrtcInput.updateCssScaling(an),dn(),e){if(ts(),window.manual_resolution&&V!=null&&H!=null)Ns(V,H),Fs(V,H,Qi);else if(q)V&&H&&Fs(V,H,!0);else if(window.enable_resize!==!1||I===`display2`){let e=window.webrtcInput?window.webrtcInput.getWindowResolution():[window.innerWidth,window.innerHeight],t=Q(e[0]),n=Q(e[1]);Ns(t,n),Is(t,n)}Os(`useCssScaling changed`)}}else console.warn(`Invalid value received for setUseCssScaling:`,t.value);break;case`setAntiAliasing`:if(typeof t.value==`boolean`){let e=vn!==t.value;vn=t.value,pa(`antiAliasingEnabled`,vn),console.log(`Set antiAliasingEnabled to ${vn} and persisted.`),e&&(ts(),Ps())}else console.warn(`Invalid value received for setAntiAliasing:`,t.value);break;case`setUseBrowserCursors`:typeof t.value==`boolean`?(Sn=t.value,pa(`use_browser_cursors`,Sn),console.log(`Set use_browser_cursors to ${Sn} and persisted.`),wn()):console.warn(`Invalid value received for setUseBrowserCursors:`,t.value);break;case`setRawPointerMotion`:typeof t.value==`boolean`?(Tn=t.value,pa(`raw_pointer_motion`,Tn),console.log(`Set raw_pointer_motion to ${Tn} and persisted.`),En()):console.warn(`Invalid value received for setRawPointerMotion:`,t.value);break;case`setTrackpadSpeed`:typeof t.value==`number`&&Number.isFinite(t.value)?(K=t.value,xa(`trackpad_speed`,String(K)),Dn()):console.warn(`Invalid value received for setTrackpadSpeed:`,t.value);break;case`setGamepadRumble`:typeof t.value==`boolean`?(On=t.value,pa(`gamepad_rumble`,On),jn()):console.warn(`Invalid value received for setGamepadRumble:`,t.value);break;case`setMacCmdAsCtrl`:typeof t.value==`boolean`?(Mn=t.value,pa(`mac_cmd_as_ctrl`,Mn),console.log(`Set mac_cmd_as_ctrl to ${Mn} and persisted.`),Nn()):console.warn(`Invalid value received for setMacCmdAsCtrl:`,t.value);break;case`setMacCtrlClickAsRightClick`:typeof t.value==`boolean`?(Bn=t.value,pa(`mac_ctrl_click_as_right_click`,Bn),console.log(`Set mac_ctrl_click_as_right_click to ${Bn} and persisted.`),Hn()):console.warn(`Invalid value received for setMacCtrlClickAsRightClick:`,t.value);break;case`setManualResolution`:{if(q){console.log(`Shared mode: setManualResolution message ignored.`);break}if(window.enable_resize===!1&&I!==`display2`){console.log(`setManualResolution ignored: the server keeps this display's size (enable_resize=false).`);break}let e=parseInt(String(t.width),10),n=parseInt(String(t.height),10);if(isNaN(e)||e<=0||isNaN(n)||n<=0){console.error(`Received invalid width/height for setManualResolution:`,t);break}console.log(`Setting manual resolution: ${e}x${n} (logical)`),window.manual_resolution=!0,V=Q(e),H=Q(n),console.log(`Rounded logical resolution to even numbers: ${V}x${H}`),Ua(fa,[`manual_resolution`,`manual_width`,`manual_height`]),da(`manual_width`,V),da(`manual_height`,H),pa(`manual_resolution`,!0),zs(),G(`manual resolution set`),Ns(V,H),Os(`manual resolution set`),Fs(V,H,Qi),rn(U)&&(console.log(`Clearing VNC stripe decoders due to manual resolution change.`),Hs(),u&&u.setTransform(1,0,0,1,0,0),u.clearRect(0,0,l.width,l.height));break}case`resetResolutionToWindow`:if(q){console.log(`Shared mode: resetResolutionToWindow message ignored.`);break}if(console.log(`Resetting resolution to window size.`),window.manual_resolution=!1,V=null,H=null,Ua(fa,[`manual_resolution`,`manual_width`,`manual_height`]),da(`manual_width`,null),da(`manual_height`,null),pa(`manual_resolution`,!1),window.enable_resize!==!1||I===`display2`){let e=window.webrtcInput?window.webrtcInput.getWindowResolution():[window.innerWidth,window.innerHeight];Is(Q(e[0]),Q(e[1])),rn(U)&&(console.log(`Clearing VNC stripe decoders due to resolution reset to window.`),Hs(),u&&u.setTransform(1,0,0,1,0,0),u.clearRect(0,0,l.width,l.height))}G(`manual resolution cleared`),Ls(),Os(`manual resolution cleared`);break;case`settings`:console.log(`Received settings message:`,t.settings),qc(t.settings);break;case`getStats`:console.log(`Received getStats message.`),Xc();break;case`clipboardUpdateFromUI`:if(console.log(`Received clipboardUpdateFromUI message.`),q){console.log(`Shared mode: Clipboard write to server blocked.`);break}fr(t.text);break;case`printRequest`:$i(t.url);break;case`clipboardCopySecret`:nr.copySecret();break;case`clipboardImageUpdate`:if(q){console.log(`Shared mode: Clipboard image write to server blocked.`),Wc(`viewers cannot set the clipboard`,`clipboardSkipReadonly`);break}if(!t.imageBlob){Wc(`no image selected`,`clipboardSkipNoImage`);break}if(!Xn){Wc(`image clipboard is disabled on the server (enable_binary_clipboard)`,`clipboardSkipBinaryDisabled`);break}fr(t.imageBlob,t.imageBlob.type||`image/png`,Wc).catch(e=>{console.warn(`Failed to send uploaded clipboard image:`,e),Wc(`send failed: `+e.message,`clipboardSkipSendFailed`)});break;case`pipelineStatusUpdate`:{console.log(`Received pipelineStatusUpdate message:`,t);let e=!1;t.video!==void 0&&k!==t.video&&(k=t.video,e=!0),t.audio!==void 0&&M!==t.audio&&(M=t.audio,e=!0),t.microphone!==void 0&&Ee!==t.microphone&&(Ee=t.microphone,e=!0),t.gamepad!==void 0&&Oe!==t.gamepad&&(Oe=t.gamepad,e=!0),e&&Hc();break}case`pipelineControl`:{console.log(`Received pipeline control message: pipeline=${t.pipeline}, enabled=${t.enabled}`);let e=t.pipeline,n=t.enabled,r=``;if(e===`video`){if(q){console.log(`Shared mode: Video pipelineControl blocked.`);break}if(nt.add(`video`),k!==n){if(k=n,r=n?`START_VIDEO`:`STOP_VIDEO`,!n){if(console.log(`Client: STOP_VIDEO requested via pipelineControl. Clearing canvas visually. Server will send PIPELINE_RESETTING for full state reset.`),u&&l)try{u.setTransform(1,0,0,1,0,0),u.clearRect(0,0,l.width,l.height)}catch(e){console.error(`Error clearing canvas on STOP_VIDEO request:`,e)}}else if(console.log(`Client: START_VIDEO requested via pipelineControl. Clearing canvas visually. Server will send PIPELINE_RESETTING for full state reset.`),u&&l)try{u.setTransform(1,0,0,1,0,0),u.clearRect(0,0,l.width,l.height)}catch(e){console.error(`Error clearing canvas on START_VIDEO request:`,e)}}}else if(e===`audio`){if(q){console.log(`Shared mode: Audio pipeline control blocked.`);break}if(I!==`primary`){console.log(`Secondary display: Audio control blocked.`);break}if(!tt){console.log(`Audio is disabled. Audio pipeline control blocked.`);break}if(n&&Hr()){console.warn(`[Main] The page's Content-Security-Policy refuses workers; audio, decoded in one, stays off.`);break}nt.add(`audio`),M!==n&&(M=n,r=n?`START_AUDIO`:`STOP_AUDIO`,s&&s.postMessage({type:`updatePipelineStatus`,data:{isActive:M}}),m&&m.setAudioActive&&m.setAudioActive(M))}else if(e===`microphone`){if(q){console.log(`Shared mode: Microphone control blocked.`);break}if(!ot){console.log(`Microphone is disabled. Microphone pipeline control blocked.`);break}nt.add(`microphone`),ct=!1,n?fl():pl()}else if(e===`webcam`){if(q){console.log(`Shared mode: Webcam control blocked.`);break}if(!st){console.log(`Webcam is disabled. Webcam pipeline control blocked.`);break}nt.add(`webcam`),lt=!1,n?hl():gl()}else console.warn(`Received pipelineControl message for unknown pipeline: ${e}`);if(r&&m&&m.readyState===WebSocket.OPEN)try{m.send(r),console.log(`Sent command to server via WebSocket: ${r}`)}catch(e){console.error(`Error sending ${r} to WebSocket:`,e)}break}case`audioDeviceSelected`:{if(console.log(`Received audioDeviceSelected message:`,t),q&&t.context===`input`){console.log(`Shared mode: Audio input device selection ignored.`);break}if(!tt){console.log(`Audio control flag is disabled. Audio device selection blocked.`);break}let{context:e,deviceId:n}=t;if(!n){console.warn(`Received audioDeviceSelected message without a deviceId.`);break}e===`input`?(Ct=n,Ee&&(pl(),setTimeout(fl,150))):e===`output`?(wt=n,zc()):console.warn(`Unknown context in audioDeviceSelected message: ${e}`);break}case`gamepadControl`:{console.log(`Received gamepad control message: enabled=${t.enabled}`);let e=t.enabled;nt.add(`gamepad`),Oe!==e&&(Oe=e,pa(`isGamepadEnabled`,Oe),Hc(),Bc());break}case`requestFullscreen`:Ba(!1);break;case`requestGamingMode`:Ba(!0);break;case`command`:if(q){console.log(`Shared mode: Arbitrary command sending to server blocked.`);break}if(!wr){console.log(`Command sending suppressed: server has command_enabled=false; not sending 'cmd,'.`);break}if(typeof t.value==`string`){let e=t.value;if(console.log(`Received 'command' message with value: "${e}". Forwarding to WebSocket.`),m&&m.readyState===WebSocket.OPEN)try{m.send(`cmd,${e}`),console.log(`Sent command to server via WebSocket: cmd,${e}`)}catch(e){console.error(`Failed to send command via WebSocket:`,e)}else console.warn(`Cannot send command: WebSocket is not open or not available.`)}else console.warn(`Received 'command' message without a string value:`,t);break;case`apps`:if(q||!wr)break;t.value&&typeof t.value==`object`&&m&&m.readyState===WebSocket.OPEN&&m.send(`apps,${JSON.stringify(t.value)}`);break;case`touchinput:trackpad`:window.webrtcInput&&typeof window.webrtcInput.setTrackpadMode==`function`&&(fn=!0,pa(`trackpadMode`,!0),window.webrtcInput.setTrackpadMode(!0));break;case`touchinput:touch`:window.webrtcInput&&typeof window.webrtcInput.setTrackpadMode==`function`&&(fn=!1,pa(`trackpadMode`,!1),window.webrtcInput.setTrackpadMode(!1))}}function Wc(e,t){console.warn(`Clipboard image upload skipped: `+e),window.postMessage({type:`fileUpload`,payload:{status:`warning`,fileName:`clipboard-image`,message:e,code:t}},window.location.origin)}function Gc(e){let t=Vn()||e&&e.message||String(e);console.error(`Failed to write the session image to the local clipboard:`,e),window.postMessage({type:`fileUpload`,payload:{status:`warning`,fileName:`clipboard-image`,message:t,code:`clipboardImageWriteFailed`}},window.location.origin)}async function Kc(e,t=`text/plain`,n=null){let r=(e,t)=>{n&&n(e,t)};if(window.clipboard_enabled===void 0){r(`the session has not reported its clipboard policy yet`,`clipboardSkipNotConnected`);return}if(!window.clipboard_enabled){r(`the server has the clipboard turned off`,`clipboardSkipDisabled`);return}if(!yn){r(`the client-to-session clipboard is turned off`,`clipboardSkipInDisabled`);return}if(!m||m.readyState!==WebSocket.OPEN){console.warn(`Cannot send clipboard data: WebSocket is not open.`),r(`not connected`,`clipboardSkipNotConnected`);return}let i=e instanceof ArrayBuffer||e instanceof Uint8Array,a;i?a=new Uint8Array(e):(a=new TextEncoder().encode(e),t=`text/plain`);let o=e;if(i)try{let{byteLength:e,hash:t}=await qn.hashBytes(a.slice().buffer);o=zn(e,t)}catch{}if(!Qn.shouldSend(o,t)){r(`already the current clipboard`,`clipboardSkipUnchanged`);return}let s=!1;await Xr(a,t,{worker:qn,send:e=>m.send(e),waitDrain:async()=>{for(;m.bufferedAmount>65536;)if(await new Promise(e=>setTimeout(e,20)),m.readyState!==WebSocket.OPEN)return s=!0,!1;return!0},chunkRawBytes:16383,nextTid:()=>++Kn}),!s&&m.readyState===WebSocket.OPEN?Qn.markSynced(o,t):r(`connection lost during send`,`clipboardSkipSendFailed`)}function qc(e,t,n=!0){let r=t?()=>{}:da,i=t?()=>{}:pa,a=t?()=>{}:xa;t||Ua(fa,Object.keys(e)),console.log(`Applying settings:`,e);let o=!1;if(e.framerate!==void 0){let n=e.framerate===ba;t||(Qr.reset(),$&&$.postMessage({type:`decodePaceReset`}),Zr!==null&&ti(null)),a(`framerate`,n?ba:String(parseFloat(String(e.framerate))));let r=n?As():parseFloat(String(e.framerate));typeof r==`number`&&Number.isFinite(r)&&(Gr=r),o=!0}if(e.webcam_encoder!==void 0){let t=String(e.webcam_encoder);Ii.includes(t)&&t!==ut&&(ut=t,a(`webcam_encoder`,t),F&&(gl(),hl()))}if(e.encoder!==void 0){let n=String(e.encoder);if(t||Da(n),!t&&!j(n)){let t=Ss(n);console.warn(`This browser has no decoder for ${n}; using the ${t} encoder.`),n=t,Ea(t,`no decoder for ${e.encoder}`)}U!==n&&(U=n,Vo(),a(`encoder`,U),o=!0,Hs(),il(),setTimeout(()=>{if(m&&m.readyState===WebSocket.OPEN)try{m.send(`REQUEST_KEYFRAME`),Ai.keyframes++}catch{}},1500))}if(e.video_crf!==void 0&&(ni=parseInt(String(e.video_crf),10),r(`video_crf`,ni),o=!0),e.video_fullcolor!==void 0&&(J=!!e.video_fullcolor,i(`video_fullcolor`,J),o=!0,Hs()),e.video_10bit!==void 0&&(ii=!!e.video_10bit,i(`video_10bit`,ii),o=!0),e.video_streaming_mode!==void 0&&(ai=!!e.video_streaming_mode,i(`video_streaming_mode`,ai),o=!0),e.jpeg_quality!==void 0&&(si=parseInt(String(e.jpeg_quality),10),r(`jpeg_quality`,si),o=!0),e.paint_over_jpeg_quality!==void 0&&(ci=parseInt(String(e.paint_over_jpeg_quality),10),r(`paint_over_jpeg_quality`,ci),o=!0),e.use_cpu!==void 0&&(li=!!e.use_cpu,i(`use_cpu`,li),o=!0,Hs()),e.cpu_encode_threading!==void 0&&(fi=!!e.cpu_encode_threading,i(`cpu_encode_threading`,fi),t||mt.add(`cpu_encode_threading`),o=!0),e.video_paintover_crf!==void 0&&(gi=parseInt(String(e.video_paintover_crf),10),r(`video_paintover_crf`,gi),o=!0),e.video_paintover_burst_frames!==void 0&&(_i=parseInt(String(e.video_paintover_burst_frames),10),r(`video_paintover_burst_frames`,_i),o=!0),e.use_paint_over_quality!==void 0&&(vi=!!e.use_paint_over_quality,i(`use_paint_over_quality`,vi),t||mt.add(`use_paint_over_quality`),o=!0),e.scaling_dpi!==void 0&&(pn=parseInt(String(e.scaling_dpi),10),o=!0,an&&!window.manual_resolution&&!q&&typeof Xt==`function`&&Xt()),e.enable_binary_clipboard!==void 0&&(Xn=!!e.enable_binary_clipboard,i(`enable_binary_clipboard`,Xn),o=!0),e.keyboard_shortcuts!==void 0&&(Un=!!e.keyboard_shortcuts,i(`keyboard_shortcuts`,Un),Wn()),e.clipboard_seamless!==void 0&&(xn=!!e.clipboard_seamless,i(`clipboard_seamless`,xn)),e.print_auto!==void 0&&(Ia.setAutomatic(e.print_auto===!0),i(`print_auto`,!!e.print_auto)),e.clipboard_in_enabled!==void 0&&(yn=!!e.clipboard_in_enabled,i(`clipboard_in_enabled`,yn),o=!0),e.clipboard_out_enabled!==void 0&&(bn=!!e.clipboard_out_enabled,i(`clipboard_out_enabled`,bn),o=!0),e.use_css_scaling!==void 0){let n={type:`setUseCssScaling`,value:!!e.use_css_scaling,persist:!t};Uc({origin:window.location.origin,data:n})}e.use_browser_cursors!==void 0&&(Sn=!!e.use_browser_cursors,wn()),e.raw_pointer_motion!==void 0&&(Tn=!!e.raw_pointer_motion,En()),e.mac_cmd_as_ctrl!==void 0&&(Mn=!!e.mac_cmd_as_ctrl,Nn()),e.mac_ctrl_click_as_right_click!==void 0&&(Bn=!!e.mac_ctrl_click_as_right_click,Hn()),e.debug===void 0?(e.rate_control_mode!==void 0&&(ca=String(e.rate_control_mode),a(`rate_control_mode`,ca),Yc(ca),o=!0),e.video_bitrate!==void 0&&(bi=parseInt(String(e.video_bitrate),10),r(`video_bitrate`,bi),t||Ge(I),o=!0),e.audio_bitrate!==void 0&&(yi=parseInt(String(e.audio_bitrate),10),r(`audio_bitrate`,yi),o=!0),e.force_aligned_resolution!==void 0&&(xi=!!e.force_aligned_resolution,i(`force_aligned_resolution`,xi),o=!0),o&&n&&Os(`handleSettingsMessage`,t?null:Object.keys(e))):(qi=e.debug===!0,pa(`debug`,qi),console.log(`Applied debug setting: ${qi}. Reloading...`),setTimeout(()=>{window.location.reload()},700))}function Jc(e){if(q)return;let t=Ha(fa,Tr,e,Or(`the settings of a display it shares`));if(Object.keys(t).length!==0){console.log(`[display] Streaming with what the display does:`,t);for(let[e,n]of Object.entries(t))window[e]=n;qc(t,!0,!1),t.encoder!==void 0&&Es(String(t.encoder),it&&it.encoder),it&&window.postMessage({type:`serverSettings`,payload:{...it}},window.location.origin)}}function Yc(e){e===`cbr`?bi=la(`video_bitrate`,bi):e===`crf`&&(ni=la(`video_crf`,ni))}function Xc(){let e={info:window.stream_info,client:window.stream_client,latest:window.stream_stats.latest,clientFps:window.fps,audioBuffer:window.currentAudioBufferSize,audioUnderrunSamples:window.currentAudioUnderrunSamples,audioDropped:window.currentAudioDropped+window.currentAudioWorkletDropped,isVideoPipelineActive:k,isAudioPipelineActive:M,isMicrophoneActive:Ee,isWebcamActive:N};e.encoderName=U,e.video_fullcolor=J,e.video_10bit=ii,e.video_streaming_mode=ai,window.parent.postMessage({type:`stats`,data:e},window.location.origin),console.log(`Sent stats message via window.postMessage:`,e)}function Zc(){if(!wl())return;q||(window.displayRefreshRate=null,Jr=Fa(e=>{window.displayRefreshRate=e,window.postMessage({type:`displayRefresh`,rate:e},window.location.origin),js(`display refresh`)}));let a=Pe()+`/`;ur=er({isChromium:Zn,getDeferredWriteInFlight:()=>$n.getInFlight(),isSharedMode:()=>q,canSync:()=>!!window.clipboard_enabled&&xn,canRead:()=>!!yn,binaryEnabled:()=>!!Xn,sendClipboardData:(e,t,n)=>Kc(e,t,n),clipboardSync:Qn});let o=()=>ur.readAndSend(),ee=()=>ur.maybeInitial();Zn&&window.addEventListener(`focus`,()=>{o()}),lr({isChromium:Zn,clipboardSync:Qn,sendClipboardData:(e,t)=>Kc(e,t),canSync:()=>!q&&!!window.clipboard_enabled&&xn,canRead:()=>!!yn,canWrite:()=>!!bn,binaryEnabled:()=>!!Xn,getSendInFlight:()=>ur.getSendInFlight(),getDeferredWriteLanding:()=>$n.getLanding(),hasPendingServerWrite:()=>$n.hasPending(),readLocalClipboard:o}).wire();let ae=()=>{if(u&&l)try{u.setTransform(1,0,0,1,0,0),u.clearRect(0,0,l.width,l.height)}catch(e){console.error(`Error clearing canvas on visibility change:`,e)}},b=null,x=!1,ue=()=>{if(x&&m&&m.readyState===WebSocket.OPEN)try{m.send(document.hidden?`PAGE_HIDDEN`:`PAGE_SHOWN`)}catch{}},pe=!1,C=()=>{if(m&&m.readyState===WebSocket.OPEN&&k&&(m.send(`STOP_VIDEO`),k=!1,pe=!0,window.postMessage({type:`pipelineStatusUpdate`,video:!1},window.location.origin),console.log(`Tab hidden: Sent STOP_VIDEO. Clearing canvas visually. Server will send PIPELINE_RESETTING for full state reset.`),u&&l))try{u.setTransform(1,0,0,1,0,0),u.clearRect(0,0,l.width,l.height)}catch(e){console.error(`Error clearing canvas on tab hidden:`,e)}};document.addEventListener(`visibilitychange`,async()=>{if(q){if(!m||m.readyState!==WebSocket.OPEN)return;if(document.hidden){if(!Sr){Sr=!0;try{m.send(`STOP_VIDEO`)}catch{}ae(),window.postMessage({type:`pipelineStatusUpdate`,video:!1},window.location.origin),console.log(`Shared mode: tab hidden, sent STOP_VIDEO to pause this viewer's feed.`)}}else{if(Sr){Sr=!1;try{m.send(`START_VIDEO`)}catch{}gc(),window.postMessage({type:`pipelineStatusUpdate`,video:!0},window.location.origin),console.log(`Shared mode: tab visible, sent START_VIDEO to resume this viewer's feed.`)}nn===null&&(console.log(`Tab is visible again, re-acquiring Wake Lock.`),await Tc())}}else if(ue(),document.hidden)b===null&&(b=setTimeout(()=>{b=null,document.hidden&&(console.log(`Tab is hidden, stopping video pipeline if active.`),C())},250));else{if(b!==null&&(clearTimeout(b),b=null),!pe&&k&&mc(),pe&&(pe=!1,console.log(`Tab is visible, resuming the video pipeline paused on hide.`),m&&m.readyState===WebSocket.OPEN&&(m.send(`START_VIDEO`),k=!0,gc(),window.postMessage({type:`pipelineStatusUpdate`,video:!0},window.location.origin),console.log(`Tab visible: Sent START_VIDEO. Clearing canvas visually. Server will send PIPELINE_RESETTING for full state reset.`),u&&l)))try{u.setTransform(1,0,0,1,0,0),u.clearRect(0,0,l.width,l.height)}catch(e){console.error(`Error clearing canvas on tab visible/start:`,e)}nn===null&&(console.log(`Tab is visible again, re-acquiring Wake Lock.`),await Tc())}});let w={imagedecoder:async e=>{let t=new ImageDecoder({data:e,type:`image/jpeg`});try{return(await t.decode()).image}finally{try{t.close()}catch{}}},bitmap:e=>createImageBitmap(new Blob([e],{type:`image/jpeg`})),img:e=>{let t=URL.createObjectURL(new Blob([e],{type:`image/jpeg`})),n=new Image;return n.src=t,n.decode().then(()=>n,e=>{throw URL.revokeObjectURL(t),e}).then(e=>(URL.revokeObjectURL(t),e))}};function he(e,t){let n=new TextEncoder().encode(`sel`+t.toString(36).padStart(9,`0`)),r=new Uint8Array(e),i=new Uint8Array(r.length+4+n.length);i[0]=255,i[1]=216,i[2]=255,i[3]=254;let a=n.length+2;return i[4]=a>>8&255,i[5]=a&255,i.set(n,6),i.set(r.subarray(2),6+n.length),i}let ge=null,_e=null;async function ve(){let e=Object.keys(w).filter(e=>(e!==`imagedecoder`||typeof ImageDecoder<`u`)&&(e!==`bitmap`||typeof createImageBitmap==`function`)&&(e!==`img`||typeof Image<`u`));if(e.length<=1)return e[0]||null;let t=1920,n,r;try{n=[];for(let e=0;e<8;e++){let r=document.createElement(`canvas`);r.width=t,r.height=136;let i=r.getContext(`2d`);i.fillStyle=`#204080`,i.fillRect(0,0,t,136),i.lineWidth=3,i.strokeStyle=`#c8c828`;for(let n=0;n<t;n+=40)i.beginPath(),i.moveTo(n+e,0),i.lineTo(n+e,136),i.stroke();let a=await new Promise(e=>r.toBlob(e,`image/jpeg`,.75));n.push(await a.arrayBuffer())}r=document.createElement(`canvas`),r.width=t,r.height=1088}catch{return e[0]}let i=r.getContext(`2d`),a=0;for(let t of e)try{let e=await w[t](he(n[0],a++));i.drawImage(e,0,0);try{e.close()}catch{}}catch{}let o=null;for(let t of e)try{let e=performance.now();for(let e=0;e<2;e++)await Promise.all(n.map(async(e,n)=>{let r=await w[t](he(e,a++));i.drawImage(r,0,n*136);try{r.close()}catch{}}));let r=performance.now()-e;(!o||r<o.ms)&&(o={name:t,ms:r})}catch{}return o?o.name:e[0]}async function ye(e,t,n,r){we++;try{let i=ge;if(!i&&(_e||=ve().then(e=>(ge=e,e&&console.log(`[jpeg] decoding stripes through ${e}`),e)).catch(()=>null),i=typeof ImageDecoder<`u`?`imagedecoder`:typeof createImageBitmap==`function`?`bitmap`:null,!i)){console.warn(`No JPEG decoder available (ImageDecoder and createImageBitmap both missing).`);return}O.push({image:await w[i](t),startY:e,frameId:n,at:r}),xe()}catch(n){console.error(`Error decoding JPEG stripe:`,n,`startY:`,e,`dataLength:`,t.byteLength)}finally{we--}}let be=!1;function xe(){be||(be=!0,requestAnimationFrame(()=>{be=!1,Se()}))}Gs=xe;function Se(){if(!l||!u){xe();return}if(T||no){let e=rn(U);T&&!e&&$o(),no&&!e&&!Co&&Ko()}let e=q?1:window.devicePixelRatio||1;if(q&&V&&H&&V>0&&H>0){let t=Q(V*e),n=Q(H*e);(l.width!==t||l.height!==n)&&(console.log(`Shared mode (paintVideoFrame): Canvas buffer ${l.width}x${l.height} out of sync with expected physical ${t}x${n} (logical: ${V}x${H}). Re-applying style.`),Fs(V,H,!0))}let t=!1;if(U===`jpeg`){qa&&!$&&!So&&Do<3&&Go();let e=we===0,n=e&&Qs.settled(),r=!1;if(u&&O.length>0){if(l.width===0||l.height===0||l.width===300&&l.height===150){let e=O[0],t=e&&e.image&&(e.image.displayHeight??e.image.height),n=e&&e.image&&(e.image.displayWidth??e.image.width);e&&e.image&&(e.startY+t>l.height||n>l.width)&&console.warn(`[paintVideoFrame] Canvas dimensions (${l.width}x${l.height}) may be too small for JPEG stripes.`)}let e=cc();for(;O.length>0;){let i=O.shift();if(i&&i.image){let a=i.frameId,o=fc[i.startY];if(a!==void 0&&o!==void 0){let e=o-a&65535;if(e>0&&e<=256){try{i.image.close()}catch{}continue}}try{if(e){!n&&a!==void 0&&Js!==null&&a!==Js&&Ys&&(uc(),Ys=!1),a!==void 0&&(Js=a);let e=i.image.displayHeight??i.image.height;i.startY+e>=l.height&&(r=!0),lc(i.image,i.startY),i.at>dc&&(dc=i.at),Ys=!0}else try{i.image.close()}catch{}a!==void 0&&(fc[i.startY]=a),t=!0}catch(e){if(console.error(`[paintVideoFrame] Error drawing JPEG segment:`,e,i),i.image&&typeof i.image.close==`function`)try{i.image.close()}catch{}}}}t&&(Ji||(Fc(),!Xi&&!q&&Ic()))}e&&(n||r)&&Ys&&u&&l.width>0&&l.height>0&&(uc(),Ys=!1)}Ui.open&&Ni.land(),(O.length>0||Ys)&&xe()}function Ce(){if(!s||!S)return;let e=new MessageChannel;try{S.postMessage({type:`pcmPort`,port:e.port1},[e.port1]),s.postMessage({type:`pcmPort`,port:e.port2},[e.port2])}catch(e){console.warn(`Could not connect the audio decoder to the worklet directly:`,e)}}function D(){if(!s||!m||typeof m.connectAudio!=`function`)return;let e=new MessageChannel;try{s.postMessage({type:`audioIn`,port:e.port1},[e.port1]),m.connectAudio(e.port2)}catch(e){console.warn(`Could not connect the socket worker to the audio decoder:`,e)}}let j=`
let ws = null, audioPort = null, audioOn = true, primary = true;
let lastTick = 0;

// Encoded webcam frames sent while the socket was down would corrupt the
// server's decoder as deltas; held back until a keyframe restores the chain.
let webcamChainBroken = false;
// Video divert: 0x03/0x04 go straight to the video worker while the page
// keeps this on, and the newest frame id is acked from here on the same
// cadence the page would use, so pacing and RTT stay honest through a stall.
// Full frames ack on receipt; JPEG acks the id the video worker reports
// presented, so a client that cannot render sheds load. An unchanged id is
// repeated on the heartbeat cadence, as the page path does.
let videoPort = null, videoDivert = false, videoAck = false, videoAckSource = 'receive';
let videoLastId = -1, videoLastIdAt = 0, videoAckedId = -1, videoAckSentAt = 0, videoAckTimer = null;
// While the page has its stats open, each message is dated with its arrival
// (epoch ms), which the thread that shows a frame measures its delay from.
let statsOn = false;

// Firefox takes each pong's payload off bufferedAmount, though a pong was
// never counted, and then refuses to take off a message larger than what is
// left: that message stays counted after it went out, and every gate reading
// the count would hold for good. So a count that stays up is checked with a
// '_sent,<n>' probe the server echoes: by the echo everything sent before the
// probe has gone out, and what the count holds beyond the bytes sent since is
// 'gone', taken off every report until the count falls below it.
let sentBytes = 0, gone = 0;
let busySince = -1;
// The bytes of the binary messages the socket has handed over. Every ack says
// the count as it leaves, off which the server reads what its path still holds
// of the stream, with nothing more sent either way.
let receivedBytes = 0;
let probeSeq = 0, probeMark = -1, probeAt = 0;
function send(data) {
  // An ack leaves with the count, whoever wrote it: the socket is read here.
  // It leaves stamped by this clock too: the page's starts at an origin of
  // its own, and acks stamped by both would read the distance between the
  // two as a way back held.
  if (typeof data === 'string' && data.startsWith('CLIENT_FRAME_ACK ')) {
    const parts = data.split(' ');
    parts[3] = (performance.timeOrigin + performance.now()).toFixed(1);
    data = parts.join(' ') + ' ' + receivedBytes;
  }
  // What pongs took off since the last read comes off 'gone' first, or the
  // new bytes would fill the gap and go unreported.
  if (ws.bufferedAmount < gone) gone = ws.bufferedAmount;
  ws.send(data);
  // Three bytes per UTF-16 unit bounds a string's UTF-8 length: counting
  // high only makes 'gone' smaller.
  sentBytes += typeof data === 'string' ? data.length * 3
    : (data.byteLength !== undefined ? data.byteLength : (data.size || 0));
}
function buffered() {
  if (!ws) return 0;
  const raw = ws.bufferedAmount;
  if (raw < gone) gone = raw;
  const now = performance.now();
  if (raw === gone) busySince = -1;
  else if (busySince < 0) busySince = now;
  else if (ws.readyState === 1 && now - busySince >= 250
      && (probeMark < 0 || now - probeAt >= 2000)) {
    probeSeq += 1;
    probeAt = now;
    try { send('_sent,' + probeSeq); probeMark = sentBytes; } catch (err) {}
  }
  return raw - gone;
}
function probeAnswered(text) {
  if (probeMark < 0 || Number(text.slice(6)) !== probeSeq) return;
  gone = Math.max(0, ws.bufferedAmount - (sentBytes - probeMark));
  probeMark = -1;
  busySince = performance.now();
  reportBuffered();
}

// The page gates its own sends on what this reports, so a socket left holding
// bytes has to be reported as it drains: reporting only on send would freeze
// the page's view at the moment of a message too big for its gate, and nothing
// would ever send again to correct it.
let bufferedTimer = null;
function reportBuffered() {
  const amount = buffered();
  self.postMessage({ type: 'buffered', amount });
  if (amount === 0) {
    if (bufferedTimer) { clearInterval(bufferedTimer); bufferedTimer = null; }
    return;
  }
  if (bufferedTimer) return;
  bufferedTimer = setInterval(() => {
    const left = buffered();
    self.postMessage({ type: 'buffered', amount: left });
    if (left === 0) { clearInterval(bufferedTimer); bufferedTimer = null; }
  }, 20);
}

function syncVideoAckTimer() {
  const want = videoDivert && videoAck;
  if (want && !videoAckTimer) {
    videoAckTimer = setInterval(() => {
      if (videoLastId < 0) return;
      if (!ws || ws.readyState !== 1) return;
      const now = performance.now();
      if (videoLastId === videoAckedId && now - videoAckSentAt < ${B} && now - videoLastIdAt >= ${B}) return;
      // The hold: how long the id waited on this tick, which a backgrounded
      // tab clamps to a second. The server subtracts it, so the round trip it
      // reports stays the path's rather than this timer's. The stamp is this
      // clock as the ack leaves, and 'send' puts the count behind it.
      const held = Math.max(0, Math.round(now - videoLastIdAt));
      try { send('CLIENT_FRAME_ACK ' + videoLastId + ' ' + held + ' ' + (performance.timeOrigin + now).toFixed(1)); videoAckedId = videoLastId; videoAckSentAt = now; } catch (err) {}
    }, 50);
  } else if (!want && videoAckTimer) {
    clearInterval(videoAckTimer);
    videoAckTimer = null;
  }
}

self.onmessage = (e) => {
  const m = e.data;
  if (m.type === 'audioPort') { audioPort = m.port; return; }
  if (m.type === 'audioState') { audioOn = !!m.active; return; }
  if (m.type === 'videoPort') {
    videoPort = m.port;
    videoPort.onmessage = (ev) => {
      const pm = ev.data;
      if (pm && pm.presentedId !== undefined) { videoLastId = pm.presentedId; videoLastIdAt = performance.now(); }
    };
    return;
  }
  if (m.type === 'videoState') {
    videoDivert = !!m.divert;
    videoAck = !!m.ack;
    videoAckSource = m.ackSource || 'receive';
    syncVideoAckTimer();
    return;
  }
  if (m.type === 'stats') { statsOn = !!m.on; return; }
  if (m.type === 'videoAckReset') {
    // The server's ids restart; the heartbeat must not repeat the old one.
    videoLastId = -1; videoAckedId = -1; videoAckSentAt = 0;
    return;
  }
  if (m.type === 'sendPort') {
    // Fully framed messages from another worker (the microphone encoder).
    m.port.onmessage = (ev) => {
      if (!ws || ws.readyState !== 1) return;
      try { send(ev.data); } catch (err) { /* onclose reports */ }
    };
    return;
  }
  if (m.type === 'webcamPort') {
    m.port.onmessage = (ev) => {
      const f = ev.data;
      if (!ws || ws.readyState !== 1) { webcamChainBroken = true; return; }
      if (webcamChainBroken && !f.keyframe) {
        try { ev.target.postMessage({ needKeyframe: true }); } catch (err) {}
        return;
      }
      const msg = new Uint8Array(3 + f.buffer.byteLength);
      msg[0] = 0x06;
      msg[1] = f.codecId;
      msg[2] = (f.keyframe ? 0x01 : 0x00) | ((((f.rotation || 0) / 90) & 0x03) << 1) | (f.flip ? 0x08 : 0x00);
      msg.set(new Uint8Array(f.buffer), 3);
      try {
        send(msg.buffer);
        if (f.keyframe) webcamChainBroken = false;
      } catch (err) { webcamChainBroken = true; }
    };
    return;
  }
  if (m.type === 'open') {
    primary = m.primary !== false;
    try {
      ws = new WebSocket(m.url, m.protocols || []);
    } catch (err) {
      // Uncaught here, the page would wait on a socket that never opens.
      self.postMessage({ type: 'close', code: 1006, reason: '', wasClean: false });
      return;
    }
    ws.binaryType = 'arraybuffer';
    sentBytes = 0; gone = 0; busySince = -1; probeMark = -1; receivedBytes = 0;
    ws.onopen = () => self.postMessage({ type: 'open' });
    ws.onerror = () => self.postMessage({ type: 'error' });
    ws.onclose = (ev) => {
      self.postMessage({ type: 'close', code: ev.code, reason: ev.reason, wasClean: ev.wasClean });
      ws = null;
    };
    ws.onmessage = (ev) => {
      const d = ev.data;
      if (d instanceof ArrayBuffer) receivedBytes += d.byteLength;
      const at = statsOn ? performance.timeOrigin + performance.now() : 0;
      if (audioPort && audioOn && primary && d instanceof ArrayBuffer &&
          d.byteLength >= 2 && new Uint8Array(d, 0, 1)[0] === 0x01) {
        // The page still owns the AudioContext, which only it can resume, so it
        // is told audio is arriving -- rarely, since this runs per packet.
        const now = Date.now();
        if (now - lastTick > 1000) { lastTick = now; self.postMessage({ type: 'audioTick' }); }
        audioPort.postMessage({ buffer: d }, [d]);
        return;
      }
      if (videoPort && videoDivert && d instanceof ArrayBuffer && d.byteLength > 6) {
        const t = new Uint8Array(d, 0, 1)[0];
        if (t === 0x03 || (t === 0x04 && d.byteLength > 10)) {
          if (videoAckSource === 'receive') {
            const head = new Uint8Array(d, 2, 2);
            videoLastId = (head[0] << 8) | head[1];
            videoLastIdAt = performance.now();
          }
          if (at) videoPort.postMessage({ buffer: d, at }, [d]);
          else videoPort.postMessage(d, [d]);
          return;
        }
      }
      if (typeof d === 'string' && d.startsWith('_sent,')) { probeAnswered(d); return; }
      if (d instanceof ArrayBuffer) {
        // Padding (0x07) is dropped here rather than handed to the page.
        if (d.byteLength >= 1 && new Uint8Array(d, 0, 1)[0] === 0x07) return;
        self.postMessage({ type: 'message', data: d, at }, [d]);
      } else self.postMessage({ type: 'message', data: d });
    };
    return;
  }
  if (!ws) return;
  if (m.type === 'send') {
    try { send(m.data); } catch (err) { /* a closing socket reports through onclose */ }
    reportBuffered();
    return;
  }
  if (m.type === 'close') { try { ws.close(m.code, m.reason); } catch (err) {} return; }
};
`;class De{constructor(e,t,n=[],r){E(this,`readyState`,void 0),E(this,`binaryType`,void 0),E(this,`onopen`,void 0),E(this,`onmessage`,void 0),E(this,`onerror`,void 0),E(this,`onclose`,void 0),E(this,`_listeners`,void 0),E(this,`_buffered`,void 0),E(this,`_worker`,void 0),E(this,`_retiring`,void 0),this.readyState=WebSocket.CONNECTING,this.binaryType=`arraybuffer`,this.onopen=this.onmessage=this.onerror=this.onclose=null,this._listeners={},this._buffered=0;let i=new Blob([j],{type:`text/javascript`}),a=URL.createObjectURL(i);this._worker=new Worker(a),URL.revokeObjectURL(a);let o=!1;this._worker.onmessage=e=>{o=!0;let t=e.data;if(t.type===`message`){let e={data:t.data,at:t.at};this.onmessage&&this.onmessage(e),this._emit(`message`,e)}else t.type===`buffered`?this._buffered=t.amount:t.type===`audioTick`?y&&y.state!==`running`&&y.resume().catch(()=>{}):t.type===`open`?(this.readyState=WebSocket.OPEN,this.onopen&&this.onopen(),this._emit(`open`,{})):t.type===`error`?(this.onerror&&this.onerror(t),this._emit(`error`,t)):t.type===`close`&&(this.readyState=WebSocket.CLOSED,this.onclose&&this.onclose(t),this._emit(`close`,t),this._retire())},this._worker.onerror=()=>{!o&&r&&setTimeout(()=>{!o&&Hr()&&(this._retire(),r())},0)},this._worker.postMessage({type:`open`,url:e,primary:t,protocols:n})}get bufferedAmount(){return this._buffered}addEventListener(e,t){(this._listeners[e]||(this._listeners[e]=[])).push(t)}removeEventListener(e,t){let n=this._listeners[e];if(!n)return;let r=n.indexOf(t);r>=0&&n.splice(r,1)}_emit(e,t){let n=this._listeners[e];if(n)for(let e of n.slice())try{e(t)}catch{}}connectAudio(e){try{this._worker.postMessage({type:`audioPort`,port:e},[e])}catch{}}setAudioActive(e){try{this._worker.postMessage({type:`audioState`,active:e})}catch{}}connectSend(e){try{this._worker.postMessage({type:`sendPort`,port:e},[e])}catch{}}connectWebcam(e){try{this._worker.postMessage({type:`webcamPort`,port:e},[e])}catch{}}connectVideo(e){try{this._worker.postMessage({type:`videoPort`,port:e},[e])}catch{}}setVideoDivert(e,t){let n=!!e&&I===`primary`&&!q;try{this._worker.postMessage({type:`videoState`,divert:!!e,ack:n,ackSource:t||`receive`})}catch{}}setStats(e){try{this._worker.postMessage({type:`stats`,on:!!e})}catch{}}resetVideoAck(){try{this._worker.postMessage({type:`videoAckReset`})}catch{}}send(e){if(this.readyState!==WebSocket.OPEN)return;if(typeof e==`string`){this._buffered+=e.length,this._worker.postMessage({type:`send`,data:e});return}let t=e instanceof ArrayBuffer?e:ArrayBuffer.isView(e)?e.buffer.slice(e.byteOffset,e.byteOffset+e.byteLength):e;this._buffered+=t.byteLength||0,this._worker.postMessage({type:`send`,data:t},[t])}close(e,t){this.readyState=WebSocket.CLOSING;try{this._worker.postMessage({type:`close`,code:e,reason:t})}catch{}this._retire()}_retire(){this._retiring||(this._retiring=!0,setTimeout(()=>{try{this._worker.terminate()}catch{}},2e3))}}async function ke(){if(I!==`primary`)console.log(`Secondary display: Audio pipeline initialization skipped.`);else if(Hr())c||console.warn(`[Main] The page's Content-Security-Policy refuses workers; audio, decoded in one, stays off.`),c=!0;else if(!window.isAudioInitializing){if(s&&y&&y.state!==`closed`&&se)return D(),!0;window.isAudioInitializing=!0;try{if(s){console.warn(`Terminating existing audio worker during init.`);let e=s;s=null,e.postMessage({type:`close`}),await new Promise(e=>setTimeout(e,50)),e.terminate()}if(y){console.warn(`Closing existing AudioContext during init.`);try{await y.close()}catch(e){console.error(e)}y=null,Rc(),se=null,S=null}y||(navigator.audioSession&&navigator.audioSession.type===`play-and-record`||dl(`playback`),y=new(window.AudioContext||window.webkitAudioContext)({sampleRate:48e3}),console.log(`Playback AudioContext initialized. Actual sampleRate:`,y.sampleRate,`Initial state:`,y.state),y.onstatechange=()=>{y&&(console.log(`Playback AudioContext state changed to: ${y.state}`),y.state===`running`&&zc())});try{await y.audioWorklet.addModule(z(`
        class AudioFrameProcessor extends AudioWorkletProcessor {
            constructor(options) {
                super();
                this.channels = (options && options.processorOptions && options.processorOptions.channels) || 2;
                this.audioBufferQueue = [];
                this.currentAudioData = null;
                this.currentDataOffset = 0;

                // Adaptive jitter depth under a fixed drop-oldest ceiling.
                // Output starts once target packets are queued; a mid-stream
                // underrun that a late delivery caused deepens the target, a
                // clean stretch decays it back, and standing depth above it is
                // trimmed a packet at a time -- so steady latency sits at the
                // smallest depth the delivery path has recently proven to
                // hold, and a jittery one (a stall upstream, Gecko routing
                // the socket through the page's thread) buys the depth it
                // demonstrably needs. The depths are durations counted in
                // packets of the frame duration the stream carries (see
                // _learnFrame), so they mean the same at every setting.
                this.frameSamples = 0;
                this._learnFrame(480);
                this.target = this.TARGET_MIN;
                this.priming = true;
                this.overCount = 0;
                this.cleanCount = 0;
                // Packets left at the moment one is pulled, tracked at its
                // minimum: the slack that proves a shallower target safe.
                // Pulls since the last arrival are held apart and committed
                // by the next one, unless the sender went quiet between them,
                // since a drain into its silence proves nothing about the
                // delivery.
                this.shiftSlackMin = Infinity;
                this.drainSlackMin = Infinity;
                // The server says when its silence gate closes (a bare quiet
                // mark): what is queued then plays out at once, however short,
                // instead of waiting for packets that are not coming, and
                // running dry after it is the sender's silence. An underrun is
                // judged by what ends it, since the mark can trail the last
                // packet by up to a frame: a packet means a late delivery,
                // which deepens the target, and the mark means silence. The
                // frame the server sends right behind the mark, carrying the
                // end of the sound, is marked too (\`ending\`): it is appended
                // to the sound, and whatever it ends is silence as well.
                this.senderQuiet = false;
                this.underrunPending = false;
                this.pendingUnderrunSamples = 0;

                // Concealment counters: zero-filled samples output on underrun, and
                // packets dropped by the drop-oldest ring when the queue overflows.
                this.underrunSamples = 0;
                this.droppedOldest = 0;
                // Every seam is smoothed over 2 ms: output fades in when priming
                // ends, the last sample decays to silence when the queue runs
                // dry, and a dropped packet's head is blended into the head of
                // the one after it -- a step at any of them is a click on tonal
                // content.
                this.FADE = Math.round(sampleRate * 0.002);
                this.fadeIn = 0;
                this.fadeOut = 0;
                this.lastOut = new Float32Array(Math.max(this.channels, 8));
                // Output RMS accumulator (channel 0), reported with each stats reply.
                this._levelAcc = 0;
                this._levelCount = 0;

                this.enqueue = (buffer, ending) => {
                    const pcmData = new Float32Array(buffer);
                    this._learnFrame(pcmData.length / this.channels);
                    if (ending) {
                        this.underrunPending = false;
                        this.pendingUnderrunSamples = 0;
                        this.senderQuiet = true;
                    } else {
                        if (this.underrunPending) {
                            this.underrunPending = false;
                            this.target = Math.min(this.target + this.STEP, this.TARGET_MAX);
                            this.underrunSamples += this.pendingUnderrunSamples;
                            this.pendingUnderrunSamples = 0;
                            this.cleanCount = 0;
                            this.shiftSlackMin = Infinity;
                            this.drainSlackMin = Infinity;
                        }
                        if (this.senderQuiet) this.senderQuiet = false;
                        else if (this.drainSlackMin < this.shiftSlackMin) this.shiftSlackMin = this.drainSlackMin;
                    }
                    this.drainSlackMin = Infinity;
                    if (this.audioBufferQueue.length >= this.MAX_BUFFER_PACKETS) this._dropHead();
                    this.audioBufferQueue.push(pcmData);
                };
                const receive = (data) => {
                    if (!data) return;
                    if (data.audioData) {
                        this.enqueue(data.audioData, !!data.quiet);
                    } else if (data.quiet) {
                        this.senderQuiet = true;
                        this.underrunPending = false;
                        this.pendingUnderrunSamples = 0;
                    }
                };
                this.port.onmessage = (event) => {
                    if (event.data.audioData || event.data.quiet) {
                        receive(event.data);
                    } else if (event.data.type === 'pcmPort' && event.data.port) {
                        // The decoder worker's own line in: decoded packets then
                        // reach this processor whatever the page's thread is doing.
                        event.data.port.onmessage = (m) => receive(m.data);
                    } else if (event.data.type === 'getBufferSize') {
                        const bufferMillis = this.audioBufferQueue.reduce((total, buf) => total + (buf.length / this.channels / sampleRate) * 1000, 0);
                        const level = this._levelCount > 0 ? Math.sqrt(this._levelAcc / this._levelCount) : 0;
                        this._levelAcc = 0;
                        this._levelCount = 0;
                        this.port.postMessage({
                            type: 'audioBufferSize',
                            size: this.audioBufferQueue.length,
                            durationMs: bufferMillis,
                            underrunSamples: this.underrunSamples,
                            droppedOldest: this.droppedOldest,
                            level: level
                        });
                    }
                };
            }

            process(inputs, outputs, parameters) {
                const output = outputs[0];
                if (!output || !output[0]) {
                    return true;
                }
                // The decoder hands interleaved f32 data with this.channels channels;
                // de-interleave into however many output channels were configured.
                const chans = output.length;
                const samplesPerBuffer = output[0].length;

                if (this.priming) {
                    const held = this.audioBufferQueue.length;
                    if (held < this.target && !(this.senderQuiet && held > 0)) {
                        this._silence(output, 0);
                        return true;
                    }
                    this.priming = false;
                    this.fadeIn = this.FADE;
                    this.fadeOut = 0;
                }

                if (this.audioBufferQueue.length === 0 && this.currentAudioData === null) {
                    this.fadeOut = this.FADE;
                    this._silence(output, 0);
                    // Full-buffer concealment.
                    this._reprime(samplesPerBuffer);
                    return true;
                }

                let data = this.currentAudioData;
                let offset = this.currentDataOffset;

                for (let sampleIndex = 0; sampleIndex < samplesPerBuffer; sampleIndex++) {
                    if (!data || offset >= data.length) {
                        if (this.audioBufferQueue.length > 0) {
                            const slack = this.audioBufferQueue.length - 1;
                            if (slack < this.drainSlackMin) this.drainSlackMin = slack;
                            data = this.currentAudioData = this.audioBufferQueue.shift();
                            offset = this.currentDataOffset = 0;
                        } else {
                            this.currentAudioData = null;
                            this.currentDataOffset = 0;
                            this.fadeOut = this.FADE;
                            this._silence(output, sampleIndex);
                            // Partial concealment.
                            this._reprime(samplesPerBuffer - sampleIndex);
                            return true;
                        }
                    }

                    const gain = this.fadeIn > 0 ? (this.FADE - this.fadeIn-- + 1) / (this.FADE + 1) : 1;
                    for (let c = 0; c < chans; c++) {
                        const v = offset < data.length ? data[offset++] * gain : output[0][sampleIndex];
                        output[c][sampleIndex] = v;
                        this.lastOut[c] = v;
                    }
                    const s0 = output[0][sampleIndex];
                    this._levelAcc += s0 * s0;
                    this._levelCount++;
                }

                this.currentDataOffset = offset;
                if (data && offset >= data.length) {
                    this.currentAudioData = null;
                    this.currentDataOffset = 0;
                }

                // Reclaims latency: depth held above target is a standing
                // delay, dropped one packet per window; long clean runs
                // shrink the target.
                if (this.audioBufferQueue.length > this.target) {
                    if (++this.overCount >= 250) {
                        this._dropHead();
                        this.overCount = 0;
                    }
                } else {
                    this.overCount = 0;
                }
                if (++this.cleanCount >= 2000) {
                    this.cleanCount = 0;
                    // Decay only over proven slack: a whole packet must have
                    // stayed spare at every pull, else a shallower target is
                    // a periodic audible probe rather than a reclaim.
                    if (this.target > this.TARGET_MIN && this.shiftSlackMin >= 2 * this.STEP) {
                        this.target = Math.max(this.TARGET_MIN, this.target - this.STEP);
                    }
                    this.shiftSlackMin = Infinity;
                }

                return true;
            }

            /**
             * Writes silence from \`from\` on, after the rest of a fade-out:
             * the last sample output decaying to zero over the fade.
             * @param {Float32Array[]} output The quantum's output channels.
             * @param {number} from First sample to write.
             */
            _silence(output, from) {
                const n = output[0].length;
                let k = from;
                for (; k < n && this.fadeOut > 0; k++, this.fadeOut--) {
                    const g = this.fadeOut / (this.FADE + 1);
                    for (let c = 0; c < output.length; c++) output[c][k] = this.lastOut[c] * g;
                }
                for (let c = 0; c < output.length; c++) output[c].fill(0, k);
            }

            /**
             * Drops the oldest queued packet, blending its head into the head
             * of the packet after it: the dropped head continues whatever
             * played before it, so the seam starts where the audio left off.
             */
            _dropHead() {
                const gone = this.audioBufferQueue.shift();
                this.droppedOldest++;
                const next = this.audioBufferQueue[0];
                if (!gone || !next) return;
                const ch = this.channels;
                const frames = Math.min(this.FADE, gone.length / ch, next.length / ch);
                for (let f = 0; f < frames; f++) {
                    const w = (f + 1) / (frames + 1);
                    for (let c = 0; c < ch; c++) {
                        const i = f * ch + c;
                        next[i] = gone[i] + (next[i] - gone[i]) * w;
                    }
                }
            }

            /**
             * Restarts priming after the queue ran dry: after the quiet mark
             * that is the sender's silence, otherwise what ends it says
             * whether the target deepens.
             * @param {number} samples Samples zero-filled when it ran dry.
             */
            _reprime(samples) {
                this.priming = true;
                this.overCount = 0;
                if (this.senderQuiet) return;
                this.underrunPending = true;
                this.pendingUnderrunSamples += samples;
            }

            /**
             * Sizes the depths for packets of \`frames\` samples per
             * channel. A target of N packets starts output once N are
             * queued, which leaves N - 1 packets of arrival slack behind the
             * one playing, so the durations are slack: the target keeps its
             * floor of two packets, deepens and decays in steps of 5 ms, and
             * stops once 50 ms of slack is reached, with the drop-oldest
             * ceiling 20 ms above that, each rounded up to whole packets --
             * two, six, one, and eight at the default 10 ms frame.
             * @param {number} frames Samples per channel in one packet.
             */
            _learnFrame(frames) {
                if (!(frames > 0) || frames === this.frameSamples) return;
                this.frameSamples = frames;
                const ms = frames * 1000 / sampleRate;
                const packets = (d) => Math.max(1, Math.ceil(d / ms - 1e-9));
                this.TARGET_MIN = 2;
                this.TARGET_MAX = 1 + packets(50);
                this.STEP = packets(5);
                this.MAX_BUFFER_PACKETS = this.TARGET_MAX + packets(20);
                if (this.target !== undefined) {
                    this.target = Math.min(Math.max(this.target, this.TARGET_MIN), this.TARGET_MAX);
                }
            }
        }
        registerProcessor('audio-frame-processor', AudioFrameProcessor);
      `));let e=ol();if(e>2)try{y.destination.channelCount=Math.min(e,y.destination.maxChannelCount||e)}catch(e){console.warn(`Could not widen audio destination:`,e)}se=new AudioWorkletNode(y,`audio-frame-processor`,{numberOfOutputs:1,outputChannelCount:[e],processorOptions:{channels:e}}),S=se.port,Ce(),S.onmessage=e=>{e.data.type===`audioBufferSize`&&(window.currentAudioBufferSize=e.data.size,window.currentAudioBufferDuration=e.data.durationMs,e.data.underrunSamples!==void 0&&(window.currentAudioUnderrunSamples=e.data.underrunSamples),e.data.droppedOldest!==void 0&&(window.currentAudioWorkletDropped=e.data.droppedOldest),e.data.level!==void 0&&(window.currentAudioLevel=Math.min(100,Math.round(e.data.level*141))))},de=y.createGain(),de.gain.value=me,se.connect(de),de.connect(y.destination),console.log(`Playback AudioWorkletProcessor initialized and connected through a GainNode for volume control.`),await zc();let t=new Blob([ll],{type:`application/javascript`}),n=URL.createObjectURL(t);if(s=new Worker(n),URL.revokeObjectURL(n),Ce(),D(),s.onmessage=e=>{let{type:t,reason:n,message:r}=e.data;if(t===`decoderInitFailed`)console.error(`[Main] Audio Decoder Worker failed to initialize: ${n}`);else if(t===`decoderError`)console.error(`[Main] Audio Decoder Worker reported error: ${r}`);else if(t===`decoderInitialized`)console.log(e.data.wasm?`[Main] Audio Decoder Worker decodes on libopus in WASM, the engine having no AudioDecoder.`:`[Main] Audio Decoder Worker confirmed its decoder is initialized.`);else if(t===`decodedAudioData`){let t=e.data.pcmBuffer;t&&S&&y&&y.state===`running`&&window.currentAudioBufferDuration<80&&S.postMessage(e.data.quiet?{audioData:t,quiet:!0}:{audioData:t},[t])}else t===`audioQuiet`&&S&&S.postMessage({quiet:!0})},s.onerror=e=>{console.error(`[Main] Uncaught error in Audio Decoder Worker:`,e.message,e),s&&=(s.terminate(),null)},S){let e=ol();s.postMessage({type:`init`,data:{initialPipelineStatus:M,channels:e,description:e>2?cl(e):null,opusUrl:sl()}}),console.log(`[Main] Audio Decoder Worker created and init message sent.`)}else console.error(`[Main] audioWorkletProcessorPort is null, cannot initialize audioDecoderWorker correctly.`)}catch(e){console.error(`Error initializing Playback AudioWorklet:`,e),y&&y.state!==`closed`&&y.close(),y=null,Rc(),se=null,S=null}}finally{window.isAudioInitializing=!1}}}async function Ne(){Hr()||(s?(console.log(`[Main] Requesting Audio Decoder Worker to reinitialize its decoder.`),s.postMessage({type:`reinitialize`})):(console.warn(`[Main] Cannot initialize decoder audio: Audio Decoder Worker not available. Call initializeAudio() first.`),h===`websockets`&&!y&&(console.log(`[Main] Audio context missing, attempting to initialize full audio pipeline for websockets.`),await ke())))}let P=location.protocol===`http:`?`ws://`:`wss://`,Ie=new URL(`${P}${window.location.host}${a}`),Le=vr();if(v)Le.length===0&&(Ie.search=`?token=${encodeURIComponent(yr)}`);else if(q){let e=new URLSearchParams;if(e.set(`role`,`viewer`),pr&&pr.startsWith(`player`)){let t=pr.replace(`player`,``);Number(t)>=2&&Number(t)<=4&&e.set(`slot`,t)}Ie.search=e.toString()}Ie.pathname+=`api/websockets`;let Re=_r.get(`socket_worker`),ze=Re===null?Z(`socket_worker`,!0):Re.toLowerCase()===`true`,Ve=null,Ge=()=>{let e=new WebSocket(Ie.href,Le);e.binaryType=`arraybuffer`;let t=0;e.addEventListener(`message`,e=>{e.data instanceof ArrayBuffer&&(t+=e.data.byteLength)}),Ve=()=>t,m=p(e)},Ke=()=>{window.selkiesTransport=m,D(),Co=!1,Bo()},qe=()=>{Ve=null;try{if(!ze)throw Error(`socket_worker=false`);if(Hr())throw Error(`the page's Content-Security-Policy refuses workers`);let e=new De(Ie.href,I===`primary`,Le,()=>{m===e&&(console.warn(`[websockets] the page's Content-Security-Policy refused the socket worker; reading on the page`),Ge(),Ke(),zt())});m=e,Ui.open&&m.setStats(!0)}catch(e){ze&&console.warn(`[websockets] socket worker unavailable, reading on the page:`,e),Ge()}Ke()};qe();let Je=()=>{if(!Co&&m&&m.readyState===WebSocket.OPEN)try{let e=U===`jpeg`&&Xs!==null,t=e?Xs:Ae,n=e?Zs:je,r=performance.now();if(t!==-1&&t!==null&&(t!==Me||r-Fe>=B||r-n<B)){let e=Math.max(0,Math.round(r-n)),i=Ve?` ${Ve()}`:``;m.send(`CLIENT_FRAME_ACK ${t} ${e} ${(performance.timeOrigin+r).toFixed(1)}${i}`),Me=t,Fe=r}}catch(e){console.error(`[Backpressure] Error sending frame ACK:`,e)}},Ye=()=>{if(S&&S.postMessage({type:`getBufferSize`}),Wi(),q)return;let e=performance.now(),t=e-ia,n=e-aa,r=1e3,i=na.size+To;if(i>0)t>=r&&(window.fps=Math.round(i*1e3/t),na.clear(),To=0,ia=e,ta=0,aa=e);else if(ta>0){if(n>=r){let t=ta*1e3/n;window.fps=Math.round(t),ta=0,aa=e,ia=e}}else(t>=r||n>=r)&&(window.fps=0,aa=e,ia=e);Ur(),Wr()},gt=async()=>{console.log(`[websockets] Connection opened!`),At=performance.now(),kt=0,oo=!1;let e=It;nt=e?new Set(e.toggled):new Set,rt=!1,at=!1,k=e&&e.toggled.has(`video`)?e.video:!0,M=e&&e.toggled.has(`audio`)?e.audio:I===`primary`,q||(Ee=!1),window.postMessage({type:`pipelineStatusUpdate`,video:k,audio:M},window.location.origin),Si=`connected_waiting_mode`,Ci=`Connection established. Waiting for server mode...`,Ga(),await rs(),await os(),await Te===`avcc`&&console.info(`[Selkies] H.264 decodes here with an avcC description; frames are reframed for it.`),nl().then(e=>{e&&location.reload()}),Qc=!0;try{sessionStorage.removeItem(`selkies_mode_flip`)}catch{}if(typeof DecompressionStream<`u`)try{m.send(`_gz,1`)}catch{}try{m.send(`_pad,1`)}catch{}if(window.postMessage({type:`trackpadModeUpdate`,enabled:fn},window.location.origin),q)console.log(`Shared mode: WebSocket opened. Waiting for 'MODE websockets' from server to start identification sequence.`);else{let e=`${Tr}_`,t={},n=cn(),r=[`video_crf`,`encoder`,`manual_resolution`,`audio_bitrate`,`video_fullcolor`,`video_10bit`,`video_streaming_mode`,`jpeg_quality`,`paint_over_jpeg_quality`,`use_cpu`,`cpu_encode_threading`,`video_paintover_crf`,`video_paintover_burst_frames`,`use_paint_over_quality`,`enable_binary_clipboard`,`rate_control_mode`,`video_bitrate`,`force_aligned_resolution`],i=[`manual_resolution`,`video_fullcolor`,`video_10bit`,`video_streaming_mode`,`use_cpu`,`cpu_encode_threading`,`use_paint_over_quality`,`enable_binary_clipboard`,`force_aligned_resolution`],a=[`video_crf`,`audio_bitrate`,`jpeg_quality`,`paint_over_jpeg_quality`,`video_paintover_crf`,`video_paintover_burst_frames`,`video_bitrate`];for(let n in localStorage)if(Object.hasOwnProperty.call(localStorage,n)&&n.startsWith(e)){let o=n.substring(e.length),s=`_${I}`,c=I!==`primary`&&o.endsWith(s),l=c?o.slice(0,-s.length):o;if(!c&&I!==`primary`&&ht.includes(l))continue;if(r.includes(l)){if(pt.includes(l)&&!mt.has(l)&&localStorage.getItem(`${n}_explicit_choice`)!==`true`)continue;let e=localStorage.getItem(n);if(i.includes(l))e=e===`true`;else if(a.includes(l)&&(e=parseInt(e,10),isNaN(e)))continue;t[l]=e}}if(t.encoder!==void 0&&Ta()&&(t.encoderFallback=!0),window.manual_resolution&&V!=null&&H!=null)t.manual_resolution=!0,t.manual_width=Q(V),t.manual_height=Q(H);else{let e=document.querySelector(`.video-container`),r=e?e.getBoundingClientRect():{width:window.innerWidth,height:window.innerHeight};t.manual_resolution=!1,t.initialClientWidth=Q(r.width*n),t.initialClientHeight=Q(r.height*n)}t.scaling_dpi=hn(),Yr=As(),Yr!==null&&(t.framerate=Yr),ao&&(t.keyboardLayout=ao),t.color_scheme=ri(),t.useCssScaling=an,t.displayId=I,t.tabId=Be();let o=We(I);o!==null&&(t.ccStartKbps=o),t.displayScale=ks(n),un=n,I===`display2`&&(t.displayPosition=ft),t.audioRedundancy=!0;try{let e=`SETTINGS,${JSON.stringify(t)}`;m.send(e),oo=!0,Zr!==null&&ei(),console.log(`[websockets] Sent initial settings (resolutions are physical) to server:`,t)}catch(e){console.error(`[websockets] Error constructing or sending initial settings:`,e)}}rr.armLegacyWindow(5e3),m.send(`cr`),console.log(`[websockets] Sent initial clipboard request (cr) to server (cache-only).`),Mc(),Tt===null&&(Tt=setInterval(Ye,500),console.log(`[websockets] Started client metrics every 500ms.`)),q||Et===null&&(Et=setInterval(Je,50),console.log(`[websockets] Started sending backpressure ACKs every 50ms.`))},_t=Promise.resolve(),L=0,vt=async e=>{let t=new Response(new Blob([e]).stream().pipeThrough(new DecompressionStream(`gzip`)));return new TextDecoder().decode(await t.arrayBuffer())},yt=!1,bt=Promise.resolve(),xt=0,St=async e=>{let t=await new Response(new Blob([e]).stream().pipeThrough(new CompressionStream(`gzip`))).arrayBuffer(),n=new Uint8Array(t.byteLength+1);return n[0]=5,n.set(new Uint8Array(t),1),n.buffer},Ct=e=>{let t=e.send.bind(e);e.send=e=>{yt&&typeof e==`string`&&e.length>=512?(xt++,bt=bt.then(async()=>{try{t(await St(e))}catch{t(e)}finally{xt--}})):typeof e==`string`&&xt>0?bt=bt.then(()=>t(e)):t(e)}},wt=a=>{if(a.data instanceof ArrayBuffer){let e=a.data,t=new DataView(e);if(e.byteLength<1||t.getUint8(0)===7)return;Ui.noteBytes(e.byteLength);let o=t.getUint8(0),c=Ui.open?a.at>0?a.at:performance.timeOrigin+performance.now():NaN;if((o===3||o===4)&&(window.videoChunksReceived++,He=performance.now(),Bt!==null&&pc()),q&&(o===3||o===4)&&(Gt=performance.now(),Kt=0,qt=0),o===1){if(I!==`primary`||e.byteLength<2)return;if((M||q)&&!Hr()){if(s){y&&y.state!==`running`&&y.resume().catch(e=>console.error(`Error resuming audio context`,e));let t=(new Uint8Array(e,1,1)[0]&lo)!==0;if(t&&e.byteLength<=2){s.postMessage({type:`quiet`});return}let n=fo(e).filter(e=>e.byteLength);for(let e=0;e<n.length;e++){if(!q&&window.currentAudioBufferDuration>=80){window.currentAudioDropped++;break}s.postMessage({type:`decode`,data:{opusBuffer:n[e],timestamp:performance.now()*1e3,quiet:t&&e===n.length-1}},[n[e]])}}else console.warn(`AudioDecoderWorker not ready. Attempting to initialize audio pipeline.`),ke().then(()=>{if(s){let t=fo(e);for(let e of t)if(e.byteLength!==0){if(!q&&window.currentAudioBufferDuration>=80){window.currentAudioDropped++;break}s.postMessage({type:`decode`,data:{opusBuffer:e,timestamp:performance.now()*1e3}},[e])}}})}}else if(o===3){if(e.byteLength<6)return;ds===`jpeg`&&(ds=null);let n=t.getUint16(2,!1);Qs.note(n),q||(Ae=n,je=performance.now());let r=t.getUint16(4,!1),i=e.slice(6);if(!q&&k&&U===`jpeg`||q&&U===`jpeg`){if(i.byteLength===0)return;ye(r,i,n,c)}}else if(o===4){if(e.byteLength<12)return;let a=t.getUint8(1),o=t.getUint16(2,!1);Qs.note(o),q||(Ae=o,je=performance.now(),na.add(Ae));let s=t.getUint16(4,!1),l=t.getUint16(6,!1),u=t.getUint16(8,!1),d=t.getUint16(10,!1),f=e.slice(12);if(q&&l>0&&u>0&&(V!==l||H!==u)&&(V=l,H=u,console.log(`Shared mode: stream is ${V}x${H} (physical).`),Fs(V,H,!0)),q&&typeof VideoDecoder>`u`){Wt||(Wt=!0,console.error(`Shared viewing needs WebCodecs VideoDecoder, which this browser lacks.`),X&&(X.textContent=`This browser cannot decode the shared stream (no WebCodecs).`,X.classList.remove(`hidden`)));return}let p=r(a);if(ds){if(n(a)!==i(ds))return;ds=null}if(_o&&rn(U)&&(q||k)){if(f.byteLength===0)return;if(p){let e=es(a,f,l,u);e!==xo&&(xo=e)}if(Qo(p,f,l,u,xo||es(a,null,l,u),o,d,c))return}if(rn(U)&&(q||k)){if(f.byteLength===0)return;let e=en[s],t=p?`key`:`delta`,r=!e||!e.hasReceivedKeyframe;if(t===`delta`&&r){xl();return}let i=e&&e.framed&&p&&!ie(ne(new Uint8Array(f)),e.description);if(!e||e.decoder.state===`closed`||i||e.decoder.state===`configured`&&(e.width!==l||e.height!==u)){if(e&&e.decoder.state!==`closed`)try{e.decoder.close()}catch(e){console.warn(`Error closing old VNC stripe decoder:`,e)}let t=new VideoDecoder({output:yc.bind(null,s),error:e=>Us(e,s)});s===0&&$r.configured(),Qr.cap!==null&&!_o&&e&&(e.width!==l||e.height!==u)&&(Qr.reset(),ti(null));let r=es(a,f,l,u),i=A()===`avcc`&&r.startsWith(`avc1`),o=i?ne(new Uint8Array(f)):null,c=Rr({codec:r,codedWidth:l,codedHeight:u,optimizeForLatency:!0,colorSpace:te(r,Fr),...o?{description:o}:{}});Y.config=c,Vi(c),en[s]={decoder:t,pendingChunks:[],width:l,height:u,framed:i,description:o,hasReceivedKeyframe:!1},e=en[s],Xe||=performance.now(),zr(c).then(e=>{if(e)return t.configure(e);{Cs(r,n(a));let e=Error(`config not supported: ${r}`);return e.quiet=!0,Promise.reject(e)}}).then(()=>{Ws(s)}).catch(e=>{if(e.quiet||console.error(`Error configuring VNC stripe decoder Y=${s}:`,e),en[s]&&en[s].decoder===t){try{t.state!==`closed`&&t.close()}catch{}delete en[s]}})}if(e){if(t===`delta`&&!e.hasReceivedKeyframe){xl();return}t===`key`&&(e.hasReceivedKeyframe=!0);let n=e.decoder.decodeQueueSize,r=$r.decide(t===`key`,o,d,n);if(Qr.decided(n,r===`lost`||r===`overload`),r===`lost`){yl(o);return}if(r===`no_key`||r===`overload`){e.hasReceivedKeyframe=!1,xl();return}let i=$s(),a={type:t,timestamp:i,data:e.framed?re(new Uint8Array(f)):f};if(e.decoder.state===`configured`){let t=new EncodedVideoChunk(a);Ui.open&&(Y.starts.set(i,performance.now()),Y.arrivals.set(Math.trunc(i),c));try{e.decoder.decode(t)}catch(e){Cl(fe(e),`stripe_decode_Y=${s}`)}}else if(e.decoder.state===`unconfigured`||e.decoder.state===`configuring`){if(e.width&&(e.width!==l||e.height!==u)){console.warn(`Dropping stale stripe chunk for Y=${s}: ${l}x${u} vs decoder ${e.width}x${e.height}.`);return}e.pendingChunks.push(a)}else console.warn(`VNC stripe decoder for Y=${s} in unexpected state: ${e.decoder.state}. Dropping chunk.`)}}}else console.warn(`Unknown binary data payload type received:`,o)}else if(typeof a.data==`string`){if(a.data.startsWith(`CC_RATE `)){Ue(I,parseFloat(a.data.substring(8)));return}if(a.data.startsWith(`CONNECTION `)){Ui.setConnection(a.data.substring(11)===`poor`);return}if(a.data===`PAGE_VISIBILITY`){x=!0,ue();return}if(a.data.startsWith(`DISPLAY_OWNER `)){console.log(`[websockets] This page owns the display now.`),Os(`display owner`),typeof Xt==`function`&&Xt();return}if(a.data.startsWith(`KILL `)){let e=a.data.substring(5);console.error(`Received KILL message from server: ${e}`),tl(),m&&(m.onclose=()=>{},m.close()),X&&(X.textContent=`Connection Terminated: ${e}`,X.classList.remove(`hidden`));return}if(a.data.startsWith(`AUTH_SUCCESS,`)){let e;try{let t=a.data.substring(13),n=JSON.parse(t);if(!Zt(n))throw Error(`not a role verdict: ${t}`);e=n}catch(e){console.error(`Failed to parse AUTH_SUCCESS message:`,e);return}g=e.role,_=e.slot,console.log(`Authentication successful. Received Role: ${g}, Slot: ${_}`),kn({pad:Qt(_)!==null}),window.postMessage({type:`clientRoleUpdate`,role:g},window.location.origin),window.webrtcInput&&typeof window.webrtcInput.updateControllerSlot==`function`&&window.webrtcInput.updateControllerSlot(_),g===`viewer`&&(console.log(`Token-based client is a 'viewer'. Applying shared mode compatibility settings.`),q=!0,window.webrtcInput&&window.webrtcInput.setSharedMode(!0),pr=`shared`,mr=$t(_),(!V||V<=0||!H||H<=0)&&(V=1280,H=720),Fs(V,H,!0),window.addEventListener(`resize`,()=>{q&&V&&H&&V>0&&H>0&&Fs(V,H,!0)}),Bs(),Qe&&(console.log(`Post-init sync: Forcing shared mode state because 'MODE websockets' was handled before auth.`),xr=`ready`,m&&m.readyState===WebSocket.OPEN&&(m.send(`STOP_VIDEO`),setTimeout(()=>{m&&m.readyState===WebSocket.OPEN&&(document.hidden?(Sr=!0,console.log(`Shared mode: hidden on init, leaving video paused.`)):(m.send(`START_VIDEO`),console.log(`Shared mode: Sent START_VIDEO after initial STOP_VIDEO.`)))},250))))}if(a.data.startsWith(`MK_ACCESS,`)){let e=parseInt(a.data.split(`,`)[1])===1;console.log(`Received MK_ACCESS update: ${e}`),kn({input:e}),window.webrtcInput&&(e?window.webrtcInput.isInputAttached()||(console.log(`MK Access Granted: Attaching input context.`),window.webrtcInput.attach_context()):(console.log(`MK Access Revoked: Detaching input context.`),window.webrtcInput.detach_context()))}if(a.data.startsWith(`ROLE_UPDATE,`)){let e;try{let t=a.data.substring(12),n=JSON.parse(t);if(!Zt(n))throw Error(`not a role verdict: ${t}`);e=n}catch(e){console.error(`Failed to parse ROLE_UPDATE message:`,e);return}console.log(`Received role update. New role: ${e.role}, New slot: ${e.slot}`);let t=_;g=e.role,_=e.slot,kn({pad:Qt(_)!==null}),window.webrtcInput&&typeof window.webrtcInput.updateControllerSlot==`function`&&window.webrtcInput.updateControllerSlot(_),t!==null&&_===null?window.webrtcInput&&window.webrtcInput.gamepadManager&&(console.log(`Controller slot revoked, disabling gamepad polling.`),window.webrtcInput.gamepadManager.disable()):t===null&&_!==null&&(window.webrtcInput&&window.webrtcInput.gamepadManager&&Oe?(console.log(`Controller slot granted and global gamepad toggle is ON. Enabling gamepad polling.`),window.webrtcInput.gamepadManager.enable()):window.webrtcInput&&window.webrtcInput.gamepadManager&&console.log(`Controller slot granted, but global gamepad toggle is OFF. Polling remains disabled.`))}if(a.data===`MODE websockets`){if(Pt=!0,h=`websockets`,console.log(`[websockets] Switched to websockets mode.`),Si=`initializing`,Ci=`Initializing WebSocket mode...`,Ga(),!v){let e=dr();e===`#shared`?(g=`viewer`,_=null):e.startsWith(`#player`)?(g=`viewer`,_=parseInt(e.substring(7),10)||null,_!==null&&(mr=_-1)):(g=`controller`,_=1,mr=0),console.log(`Legacy mode detected. Role from hash: ${g}, Slot: ${_}`),kn({pad:g===`viewer`&&Qt(_)!==null,input:!1}),Ic()}Hs(),il(),q||(pl(),gl(),v||Ic()),ke().then(e=>{e||Ne()}),v&&Ic(),window.webrtcInput&&typeof window.webrtcInput.setTrackpadMode==`function`&&(window.webrtcInput.setTrackpadMode(fn),window.webrtcInput.resumePointerEcho()),oa&&oa.classList.add(`hidden`),X&&!Nt&&X.classList.remove(`hidden`),xe(),q?(xr=`ready`,console.log(`Shared mode: Received 'MODE websockets'. Requesting initial stream with STOP/START_VIDEO. State: ready.`),vc(),m&&m.readyState===WebSocket.OPEN&&(m.send(`STOP_VIDEO`),setTimeout(()=>{m&&m.readyState===WebSocket.OPEN&&(document.hidden?(Sr=!0,console.log(`Shared mode: hidden on init, leaving video paused.`)):(m.send(`START_VIDEO`),console.log(`Shared mode: Sent START_VIDEO after initial STOP_VIDEO.`)))},250))):m&&m.readyState===WebSocket.OPEN&&M&&(rt?m.send(`START_AUDIO`):at=!0),Ci=`Waiting for stream...`,Ga(),Qe=!0,Ui.subscribe(),Yi!==null&&clearInterval(Yi);let e=0;Yi=setInterval(()=>{Ji||!k||fs||!m||m.readyState!==WebSocket.OPEN||e>=5?(clearInterval(Yi),Yi=null):(e++,console.log(`No frame since connect; requesting keyframe (attempt ${e}).`),xl())},3e3)}else if(h===`websockets`){if(a.data.startsWith(`{`)){let e;try{e=JSON.parse(a.data)}catch(e){console.error(`Error parsing JSON:`,e);return}if(!f(e)){let t=oe(e).type;typeof t==`string`&&d.includes(t)&&console.warn(`Unreadable server message:`,a.data.slice(0,200));return}let t=e;if(t.type===`stream_info`)Ui.setInfo(t.info),Ir(t.info);else if(t.type===`stream_stats`)Ui.serverSample(t.stats);else if(t.type===`display_settings`)Jc(t.settings||{});else if(t.type===`server_settings`){if(it=t.settings,I!==`primary`&&t.settings.second_screen&&t.settings.second_screen.value===!1){console.error(`The server reports no second display is available. This client will not function.`),X&&(X.textContent=`Error: A second display is not available on this server.`,X.classList.remove(`hidden`)),m&&(m.onclose=()=>{},m.close()),tl();return}let e=Na(t.settings);if(typeof window.encoder==`string`&&window.encoder!==U){let e=window.encoder;console.log(`Server settings switch encoder ${U} -> ${e}.`),U=e,Vo(),Hs(),il()}Number.isFinite(parseFloat(String(window.framerate)))&&(Gr=parseFloat(String(window.framerate)));let n=t.settings.framerate;Kr=n&&n.min!==void 0?{min:n.min,max:n.max}:null,js(`server framerate span`),typeof window.video_fullcolor==`boolean`&&(J=window.video_fullcolor);let r=t.settings&&t.settings.video_fullcolor;is=!!(r&&r.locked),J&&as(`full color the server announced is not decoded here`),typeof window.video_10bit==`boolean`&&(ii=window.video_10bit);let i=t.settings&&t.settings.video_10bit;ss=!!(i&&i.locked),ii&&ls(`10-bit the server announced is not decoded here`),typeof window.video_streaming_mode==`boolean`&&(ai=window.video_streaming_mode);let a=t.settings&&t.settings.command_enabled;wr=a&&typeof a.value==`boolean`?a.value:!0,rt||(rt=!0,Vc(t.settings),Pc(),document.hidden&&!q&&(console.log(`Tab is hidden on connect, pausing video until it is shown.`),C())),at&&(at=!1,M&&m&&m.readyState===WebSocket.OPEN&&m.send(`START_AUDIO`));let o=t.settings&&t.settings.enable_resize;o&&typeof o.value==`boolean`&&(window.enable_resize=o.value);let s=t.settings&&t.settings.clipboard_in_enabled;s&&typeof s.value==`boolean`&&(yn=s.value);let c=t.settings&&t.settings.clipboard_out_enabled;c&&typeof c.value==`boolean`&&(bn=c.value);let l=t.settings&&t.settings.enable_binary_clipboard;l&&typeof l.value==`boolean`&&(Xn=l.locked?l.value:Z(`enable_binary_clipboard`,l.value));let u=t.settings&&t.settings.webcam_encoder,d=u?ce(u.value):void 0;if(u&&d!==void 0&&Ii.includes(d)){let e=ga(`webcam_encoder`,d);ut=u.locked||!Ii.includes(e)?d:e}let f=t.settings&&t.settings.webcam_max_bitrate,p=f?le(f.value):void 0;p!==void 0&&p>0&&(dt=p*1e3);let h=ka(t.settings);h!==an&&window.postMessage({type:`setUseCssScaling`,value:h},window.location.origin);let g=Aa(t.settings);g!==Tn&&(Tn=g,En());let _=ja(t.settings);_!==Mn&&(Mn=_,Nn());let te=Ma(t.settings);if(te!==Bn&&(Bn=te,Hn()),ee(),Ze(t.settings),window.postMessage({type:`serverSettings`,payload:t.settings},window.location.origin),Object.keys(e).length>0&&(console.log(`Client settings were sanitized by server rules. Sending updates back to server:`,e),qc(e,!0)),t.settings.encoder_backends){let e=t.settings.encoder_backends.value;gs=ui(e)?e:null}typeof window.encoder==`string`&&Es(window.encoder,t.settings.encoder);let v=t.settings&&t.settings.manual_resolution&&t.settings.manual_resolution.value===!0;if(v||window.manual_resolution){if(console.log(`Manual resolution mode active (Server forced: ${v}, Client pref: ${window.manual_resolution}). Switching to manual resize handlers.`),v){let e=t.settings.manual_width?parseInt(String(t.settings.manual_width.value),10):0,n=t.settings.manual_height?parseInt(String(t.settings.manual_height.value),10):0;e>0&&n>0?(console.log(`Applying server-enforced manual resolution: ${e}x${n}`),window.manual_resolution=!0,V=e,H=n,Fs(V,H,Qi),G(`server resolution`)&&Os(`server resolution`)):console.warn(`Server dictated manual mode but did not provide valid dimensions.`)}else V&&H&&Fs(V,H,Qi);zs()}else console.log(`Server settings payload confirms auto mode. Switching to auto resize handlers.`),Ls()}else if(t.type===`server_apps`)t.apps&&Array.isArray(t.apps)&&window.postMessage({type:`systemApps`,apps:t.apps},window.location.origin);else if(t.type===`print_document`)dr().startsWith(`#display2`)||Ia.announce(t.name,t.size_bytes);else if(t.type===`pipeline_status`){let e=!1;t.video!==void 0&&t.video!==k&&(k=t.video,e=!0,!k&&rn(U)&&!q&&Hs()),t.audio!==void 0&&t.audio!==M&&(M=t.audio,e=!0,s&&s.postMessage({type:`updatePipelineStatus`,data:{isActive:M}}),m&&m.setAudioActive&&m.setAudioActive(M)),e&&window.postMessage({type:`pipelineStatusUpdate`,video:k,audio:M},window.location.origin)}else if(t.type===`stream_resolution`){let e=t.displayId||`primary`;if(e!==I)console.log(`Ignoring stream_resolution for display '${e}' (this page renders '${I}').`);else if(q){if(xr===`error`||xr===`idle`)console.log(`Shared mode: Received stream_resolution while in state '${xr}'. Ignoring.`);else{let e=parseInt(String(t.width),10),n=parseInt(String(t.height),10);if(e>0&&n>0){let t=Q(e),r=Q(n),i=V!==t||H!==r;i&&(console.log(`Shared mode: Received new stream resolution ${t}x${r} (physical).`),V=t,H=r,Fs(V,H,!0)),xr===`ready`&&i&&(console.log(`Shared mode: Clearing decoders and canvas for new resolution.`),Hs(),u&&l.width>0&&l.height>0&&(u.setTransform(1,0,0,1,0,0),u.clearRect(0,0,l.width,l.height)))}else console.warn(`Shared mode: Received invalid stream_resolution dimensions: ${t.width}x${t.height}`)}}else{let e=parseInt(String(t.width),10),n=parseInt(String(t.height),10);if(e>0&&n>0){let t=window.manual_resolution?1:cn(),r=Q(e),i=Q(n),a=!window.manual_resolution&&W&&r===W[0]&&i===W[1];l&&r>0&&i>0&&(l.width!==r||l.height!==i)&&(Hs(),a?(window.streamResolutionDiverged=!1,Is(W[2],W[3])):(console.log(`Server realized stream resolution ${e}x${n} (canvas buffer ${l.width}x${l.height}); reconciling.`),window.streamResolutionDiverged=!0,window.manual_resolution?(V=r,H=i,Fs(V,H,Qi)):Fs((r+.5)/t,(i+.5)/t,!0)))}else console.warn(`Received invalid stream_resolution dimensions: ${t.width}x${t.height}`)}}else console.warn(`Unexpected JSON message type:`,t.type,t)}else if(a.data.startsWith(`cursor,`))try{let e=JSON.parse(a.data.substring(7));if(!$e(e))throw Error(`not a cursor`);window.webrtcInput&&typeof window.webrtcInput.updateServerCursor==`function`&&window.webrtcInput.updateServerCursor(e)}catch(e){console.error(`Error parsing cursor data:`,e)}else if(a.data.startsWith(`clipboard_reply,`))a.data.substring(16)===`cr`&&ar();else if(a.data===`clipboard_secret`)nr.markSecret();else if(a.data.startsWith(`clipboard_start,`)){let e=a.data.split(`,`);nr.begin(e[1],parseInt(e[2],10),sr())}else if(a.data.startsWith(`clipboard_data,`))nr.push(a.data.substring(15));else if(a.data===`clipboard_finish`)nr.finish();else if(a.data.startsWith(`clipboard_binary,`)){let e=a.data.split(`,`);if(e.length<3){console.error(`Malformed binary clipboard message from server:`,a.data);return}nr.single(e[1],e[2],sr())}else if(a.data.startsWith(`clipboard,`))nr.single(`text/plain`,a.data.substring(10),sr());else if(a.data.startsWith(`system,`))try{let e=oe(JSON.parse(a.data.substring(7)));if(e.action===`reload`)window.location.reload();else if(typeof e.action==`string`&&e.action.startsWith(`command_error,`)&&!q)window.postMessage({type:`fileUpload`,payload:{status:`warning`,fileName:`command`,message:e.action.slice(14),code:`commandFailed`}},window.location.origin);else if(typeof e.action==`string`&&e.action.startsWith(`apps_`)&&!q)ra(e.action);else if(typeof e.action==`string`&&e.action.startsWith(`rumble,`)&&window.webrtcInput){let[t,n,r,i]=e.action.split(`,`).slice(1).map(Number);window.webrtcInput.rumble(t,n,r,i)}else typeof e.action==`string`&&e.action.startsWith(`pointer,`)&&window.webrtcInput?window.webrtcInput.onPointerEcho(e.action):typeof e.action==`string`&&e.action.startsWith(`caret,`)&&window.webrtcInput&&window.webrtcInput.onCaret(e.action)}catch(e){console.error(`Error parsing system data:`,e)}else if(a.data===`VIDEO_STARTED`&&!q)pc(),k=!0,window.postMessage({type:`pipelineStatusUpdate`,video:!0},window.location.origin);else if(a.data===`VIDEO_STOPPED`&&!q)console.log(`Client: Received VIDEO_STOPPED. Updating isVideoPipelineActive=false. Expecting PIPELINE_RESETTING from server for full state reset.`),k=!1,window.postMessage({type:`pipelineStatusUpdate`,video:!1},window.location.origin);else if(a.data.startsWith(`PIPELINE_RESETTING `)){let e=a.data.split(` `),t=e.length>1?e[1]:`primary`;console.log(`[websockets] Received PIPELINE_RESETTING for display '${t}'.`),q&&t===`primary`||!q&&t===I?(vl(`PIPELINE_RESETTING from server for display '${t}'`),q?(console.log(`Shared mode: Primary pipeline reset. Client remains in ready state.`),xr=`ready`):console.log(`Display '${I}': Video reset complete.`)):console.log(`Ignoring PIPELINE_RESETTING for '${t}' as this client is '${q?`shared`:I}'.`)}else if(a.data.startsWith(`DISPLAY_CONFIG_UPDATE,`))try{let n=a.data.substring(a.data.indexOf(`,`)+1),r=JSON.parse(n);if(!et(r))throw Error(`not a display configuration`);if(t=r.layouts||null,on=!!r.wayland,sn=!!r.finger_scroll,window.webrtcInput&&window.webrtcInput.setFingerScroll&&window.webrtcInput.setFingerScroll(sn),window.webrtcInput&&window.webrtcInput.setDisplayLayouts&&window.webrtcInput.setDisplayLayouts(t,I),dn(),I===`primary`){let t=r.displays.includes(`display2`);e!==t&&(console.log(`Secondary display connection status changed to: ${t}`),e=t,wn())}}catch(e){console.error(`Error parsing DISPLAY_CONFIG_UPDATE:`,e,`Original data:`,a.data)}else if(a.data===`AUDIO_STARTED`&&!q)M=!0,window.postMessage({type:`pipelineStatusUpdate`,audio:!0},window.location.origin),s&&s.postMessage({type:`updatePipelineStatus`,data:{isActive:!0}}),m&&m.setAudioActive&&m.setAudioActive(!0);else if(a.data===`AUDIO_STOPPED`&&!q)M=!1,window.postMessage({type:`pipelineStatusUpdate`,audio:!1},window.location.origin),s&&s.postMessage({type:`updatePipelineStatus`,data:{isActive:!1}}),m&&m.setAudioActive&&m.setAudioActive(!1);else if(a.data===`AUDIO_DISABLED`&&!q){if(console.log(`Server reports audio is disabled. Tearing down audio workers.`),tt=!1,M=!1,s&&(s.postMessage({type:`updatePipelineStatus`,data:{isActive:!1}}),m&&m.setAudioActive&&m.setAudioActive(!1),s.postMessage({type:`close`}),setTimeout(()=>{s&&=(s.terminate(),null)},50)),y){try{y.close()}catch(e){console.error(`Error closing AudioContext on AUDIO_DISABLED:`,e)}y=null,Rc(),se=null,S=null}window.postMessage({type:`pipelineStatusUpdate`,audio:!1},window.location.origin)}else if(a.data===`MICROPHONE_DISABLED`&&!q)console.log(`Server reports microphone is disabled. Stopping microphone capture.`),ot=!1,pl(),window.postMessage({type:`pipelineStatusUpdate`,microphone:!1},window.location.origin);else if(a.data===`WEBCAM_DISABLED`&&!q)console.log(`Server reports webcam is disabled. Stopping webcam capture.`),st=!1,gl(),window.postMessage({type:`pipelineStatusUpdate`,webcam:!1},window.location.origin);else if(a.data===`WEBCAM_KEYFRAME`)F&&F.requestKeyframe();else if(a.data.startsWith(`CAPTURE_DEMAND `)&&!q){let[e,t]=a.data.slice(15).split(` `);e===`webcam`&&st&&!nt.has(`webcam`)?t===`1`?lt||hl(!0):gl():e===`microphone`&&ot&&!nt.has(`microphone`)&&(t===`1`?ct||fl(!0):pl())}}}},Dt=e=>{let t=e.data;if(t instanceof ArrayBuffer){if(t.byteLength>=1&&new Uint8Array(t,0,1)[0]===5){L++;let e=t.slice(1);_t=_t.then(async()=>{try{wt({data:await vt(e)})}catch(e){console.error(`[websockets] gzip control inflate failed:`,e)}finally{L--}});return}wt(e)}else t===`_gz,1`?typeof CompressionStream<`u`&&(yt=!0):L>0?_t=_t.then(()=>wt({data:t})):wt({data:t})},jt=e=>{console.error(`[websockets] Error:`,e),Si=`error`,Ci=`WebSocket connection error.`,Ga(),Tt&&=(clearInterval(Tt),null),Et&&=(clearInterval(Et),null),Oc(),q&&(console.error(`Shared mode: WebSocket error. Resetting shared state to 'error'.`),xr=`error`)},Lt=e=>{if(console.log(`[websockets] Connection closed`,e),x=!1,Ui.disconnected(),window.webrtcInput&&typeof window.webrtcInput.stopRumble==`function`&&window.webrtcInput.stopRumble(),nr.reset(),window.__selkiesAuthProbe&&window.__selkiesAuthProbe(),e.code===4001){console.error(`Server rejected connection: Invalid token. Disabling reconnect.`),tl(),Ci=`Connection Failed: Invalid Token`,Ga();return}e.code===4002&&(console.log(`Server closed connection due to permission change. Reconnecting...`),Ot=!0);let t=/superseded/i.test(e.reason||``);t&&(console.warn(`Session superseded by a new connection. Auto-reconnect disabled.`),tl()),Si=`disconnected`,Pt=!1,Ci=t?`Session opened elsewhere. Reload this page to take over.`:`WebSocket disconnected. Attempting to reconnect...`,Ga(),Tt&&=(clearInterval(Tt),null),Et&&=(clearInterval(Et),null);let n=!t&&!Ot;n&&At&&!Nt&&(Nt=!0,Rt=performance.now(),It={toggled:new Set(nt),video:k,audio:M,microphone:Ee,webcam:N}),il(),Hs(),oc(),q||(pl(),gl()),k=!1,M=!1,Ee=!1;let r=()=>{Oc(),s&&=(s.postMessage({type:`close`}),null),window.postMessage({type:`pipelineStatusUpdate`,video:!1,audio:!1},window.location.origin)};Nt&&n?(S&&S.postMessage({quiet:!0}),Ft===null&&(Ft=setTimeout(()=>{Ft=null,Ji||(Nc(),Pt?k&&X&&X.classList.remove(`hidden`):(r(),X&&X.classList.remove(`hidden`)))},1500))):(Nc(),r()),q&&(console.log(`Shared mode: WebSocket closed. Resetting shared state to 'idle'.`),xr=`idle`,_c()),Ae=-1,Xs=null,Me=-1,Js=null,Ys=!1,yt=!1,t||(Ji=!1,X&&!Nt&&X.classList.remove(`hidden`),At&&performance.now()-At>=1e4&&(R=0),$c(e.code===1006&&R===0)),At=0},zt=()=>{Ct(m),m.onopen=gt,m.onmessage=Dt,m.onerror=jt,m.onclose=Lt};zt(),Mt=()=>{qe(),zt()}}let Qc=!1;function $c(e=!1){if(Dt!==null||!Mt)return;let t=Math.min(400*2**R,1e3);if(R++,e&&!window.__selkiesModeSwitching&&!Ot){el(!0);return}let n=setTimeout(async()=>{if(window.__selkiesModeSwitching){Dt=null;return}let e=new URL(window.location.href);e.pathname=Pe()+`/api/websockets`;let t=await Ie(e.href,gr());Dt===n&&(Dt=null,t?t.status===409||Ot||kt>=3?rl(t):el():$c())},t);Dt=n}function el(e=!1){e||kt++,console.log(`[websockets] Reconnecting in place (attempt ${R}).`),Mt();let t=m;setTimeout(()=>{m===t&&t.readyState===WebSocket.CONNECTING&&t.close()},5e3)}window.addEventListener(`online`,()=>{Dt!==null&&(tl(),R=0,$c())});function tl(){Dt!==null&&clearTimeout(Dt),Dt=null}async function nl(){let e=await Le(gr());return e===null?!1:jt===null?(jt=e,!1):e!==jt}function rl(e){let t=null;try{t=sessionStorage.getItem(`selkies_mode_flip`)}catch{}if(!Qc&&!t&&e.status===409){try{sessionStorage.setItem(`selkies_mode_flip`,`1`)}catch{}Er(`${Tr}_stream_mode`,`webrtc`),console.warn(`[websockets] Server is serving WebRTC (endpoint 409); switching stored mode.`)}location.reload()}document.readyState===`loading`?document.addEventListener(`DOMContentLoaded`,Zc):Zc();function il(){let e=0;for(;O.length>0;){let t=O.shift();if(t&&t.image&&typeof t.image.close==`function`)try{t.image.close(),e++}catch{}}e>0&&console.log(`Cleanup: Closed ${e} JPEG stripe images.`),fc={},Js=null,Ys=!1}let al={6:{streams:4,coupled:2,mapping:[0,4,1,2,3,5]},8:{streams:5,coupled:3,mapping:[0,6,1,2,3,4,5,7]}};function ol(){let e=parseInt(String(window.audio_channels),10);return e===1||e===2||e===6||e===8?e:2}function sl(){return new URL(`codecs/libopus-wasm/index.js`,document.baseURI).href}function cl(e){let t=al[e];if(!t)return null;let n=new ArrayBuffer(21+e),r=new Uint8Array(n),i=new DataView(n);return r.set([79,112,117,115,72,101,97,100]),r[8]=1,r[9]=e,i.setUint16(10,0,!0),i.setUint32(12,48e3,!0),i.setInt16(16,0,!0),r[18]=1,r[19]=t.streams,r[20]=t.coupled,r.set(t.mapping,21),n}let ll=`
  let decoderAudio;
  let pipelineActive = true;
  let currentDecodeQueueSize = 0;
  // libopus-wasm, where the engine has no AudioDecoder, and whether no decoder
  // can be had, which leaves packets undecoded until the page asks again.
  let opusUrl = null;
  let opusModule = null;
  let decoderUnavailable = false;
  // Set once the page hands over the worklet's line; until then decoded packets
  // go back through the page, which is also the path a worklet-less build takes.
  let pcmPort = null;
  let audioIn = null;
  let lastAudioTs = null;

  // Outputs still due before a pending mark goes out; 0 when none is pending.
  let quietAfter = 0;
  // Per decode in flight, in order: whether that frame ends a sound, so its PCM
  // goes to the worklet marked quiet.
  const endsSound = [];

  // Tells the worklet the server's silence gate closed, behind the PCM of every
  // packet before the mark and ahead of any after it: a mark that overtakes a
  // decode waits for the outputs due when it came, and no more.
  function forwardQuiet() {
    if (currentDecodeQueueSize > 0) { quietAfter = currentDecodeQueueSize; return; }
    postQuiet();
  }

  function postQuiet() {
    quietAfter = 0;
    if (pcmPort) pcmPort.postMessage({ quiet: true });
    else self.postMessage({ type: 'audioQuiet' });
  }

  // One decode's output has gone to the worklet (or been dropped).
  function outputDone() {
    if (quietAfter > 0 && --quietAfter === 0) postQuiet();
  }

  function audioTsNewer(a, b) {
    const d = (a - b) >>> 0;
    return d !== 0 && d < 0x80000000;
  }

  function extractOpusFrames(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    if (arrayBuffer.byteLength <= 2) return [];
    const nRed = bytes[1] & ~${lo};
    if (!nRed) { lastAudioTs = null; return [arrayBuffer.slice(2)]; }
    // With n_red > 0 the bytes after the flag word are headers, not Opus, so a
    // truncated fixed part leaves no primary to salvage.
    if (arrayBuffer.byteLength < 6 + nRed * 4 + 1) { lastAudioTs = null; return []; }
    const pts = ((bytes[2] << 24) | (bytes[3] << 16) | (bytes[4] << 8) | bytes[5]) >>> 0;
    let pos = 6;
    const offsets = [], lens = [];
    for (let i = 0; i < nRed; i++) {
      const field = (bytes[pos + 1] << 16) | (bytes[pos + 2] << 8) | bytes[pos + 3];
      offsets.push((field >> 10) & 0x3fff);
      lens.push(field & 0x3ff);
      pos += 4;
    }
    pos += 1;
    // The declared block lengths must fit the payload: slice() clamps silently,
    // and the primary cannot be located without trustworthy lengths.
    let declared = pos;
    for (let i = 0; i < nRed; i++) { declared += lens[i]; }
    if (declared > arrayBuffer.byteLength) { lastAudioTs = null; return []; }
    const blocks = [];
    for (let i = 0; i < nRed; i++) {
      blocks.push({ ts: (pts - offsets[i]) >>> 0, buf: arrayBuffer.slice(pos, pos + lens[i]) });
      pos += lens[i];
    }
    blocks.push({ ts: pts, buf: arrayBuffer.slice(pos) });
    if (lastAudioTs === null) {
      lastAudioTs = pts;
      return [blocks[blocks.length - 1].buf];
    }
    const out = [];
    let last = lastAudioTs;
    for (const b of blocks) {
      if (audioTsNewer(b.ts, last)) { out.push(b.buf); last = b.ts; }
    }
    lastAudioTs = last;
    return out;
  }
  const decoderConfig = {
    codec: 'opus',
    numberOfChannels: 2,
    sampleRate: 48000,
  };

  // An Opus frame length field at pos (RFC 6716 3.2.1): [bytes it takes, length].
  function frameLength(u8, pos) {
    const b = u8[pos];
    return b < 252 ? [1, b] : [2, b + 4 * u8[pos + 1]];
  }

  // The elementary packets of a multistream packet. Every stream but the last
  // is self-delimited (RFC 6716 Appendix B): a plain packet with one more
  // length field in front of its last frame's data, which is cut out here.
  function splitStreams(buf, streams) {
    const u8 = new Uint8Array(buf);
    const out = [];
    let pos = 0;
    for (let s = 0; s < streams - 1; s++) {
      if (pos >= u8.length) return null;
      const start = pos;
      const code = u8[pos++] & 3;
      let pad = 0, data = 0, sdAt, sdSize, n, len;
      if (code === 2) {
        [n, len] = frameLength(u8, pos); pos += n; data = len;
      } else if (code === 3) {
        const count = u8[pos++];
        if (count & 0x40) {
          let p;
          do { p = u8[pos++]; pad += p === 255 ? 254 : p; } while (p === 255);
        }
        if (count & 0x80) {
          for (let i = 0; i < (count & 0x3f) - 1; i++) { [n, len] = frameLength(u8, pos); pos += n; data += len; }
        }
      }
      sdAt = pos;
      [sdSize, len] = frameLength(u8, pos);
      pos += sdSize;
      data = code === 1 ? 2 * len : code === 3 && !(u8[start + 1] & 0x80) ? (u8[start + 1] & 0x3f) * len : data + len;
      const end = pos + data + pad;
      if (end > u8.length) return null;
      const plain = new Uint8Array(end - start - sdSize);
      plain.set(u8.subarray(start, sdAt), 0);
      plain.set(u8.subarray(sdAt + sdSize, end), sdAt - start);
      out.push(plain.buffer);
      pos = end;
    }
    out.push(buf.slice(pos));
    return out;
  }

  // A decoder for the surround layout of an OpusHead description: one mono or
  // stereo decoder per elementary stream, whose outputs are reassembled into
  // interleaved frames of the channels the mapping table names, in order.
  function surroundDecoder(description, channels, onPcm, onError) {
    const head = new Uint8Array(description);
    const streams = head[19], coupled = head[20];
    const mapping = Array.from(head.subarray(21, 21 + channels));
    const decoders = [], held = [];
    const assemble = () => {
      while (held.every((q) => q.length > 0)) {
        const parts = held.map((q) => q.shift());
        const frames = parts[0].frames;
        const pcm = new Float32Array(frames * channels);
        mapping.forEach((coded, c) => {
          if (coded === 255) return;
          const stream = coded < 2 * coupled ? coded >> 1 : coupled + coded - 2 * coupled;
          const plane = parts[stream].planes[coded < 2 * coupled ? coded & 1 : 0];
          for (let f = 0; f < frames && f < plane.length; f++) pcm[f * channels + c] = plane[f];
        });
        onPcm(pcm.buffer);
      }
    };
    for (let k = 0; k < streams; k++) {
      held.push([]);
      decoders.push(new AudioDecoder({
        output: (d) => {
          const planes = [];
          for (let c = 0; c < d.numberOfChannels; c++) {
            const plane = new Float32Array(d.numberOfFrames);
            d.copyTo(plane, { planeIndex: c, format: 'f32-planar' });
            planes.push(plane);
          }
          held[k].push({ frames: d.numberOfFrames, planes });
          d.close();
          assemble();
        },
        error: onError,
      }));
    }
    return {
      get state() {
        return decoders.some((d) => d.state === 'closed') ? 'closed'
          : decoders.every((d) => d.state === 'configured') ? 'configured' : 'unconfigured';
      },
      async configure() {
        for (let k = 0; k < streams; k++) {
          decoders[k].configure({ codec: 'opus', sampleRate: 48000, numberOfChannels: k < coupled ? 2 : 1 });
        }
      },
      decode(chunk) {
        const bytes = new Uint8Array(chunk.byteLength);
        chunk.copyTo(bytes);
        const parts = splitStreams(bytes.buffer, streams);
        if (!parts) throw new Error('malformed multistream packet');
        parts.forEach((part, k) => decoders[k].decode(
          new EncodedAudioChunk({ type: 'key', timestamp: chunk.timestamp, data: part })));
      },
      close() {
        for (const d of decoders) { try { d.close(); } catch (e) { /* closed */ } }
      },
    };
  }

  // libopus in WASM for an engine with no AudioDecoder: mono and stereo decode
  // as they are, surround one elementary stream at a time into the order of
  // the description's mapping table, as surroundDecoder does. A packet's PCM
  // goes out a microtask after its decode call, as a WebCodecs output would,
  // so the caller's queue accounting has run first.
  function wasmDecoder(config, onPcm, onError) {
    const channels = config.numberOfChannels;
    const head = channels > 2 && config.description ? new Uint8Array(config.description) : null;
    const streams = head ? head[19] : 1, coupled = head ? head[20] : 0;
    const mapping = head ? Array.from(head.subarray(21, 21 + channels)) : null;
    const decoders = [];
    const dec = {
      state: 'configuring',
      decode(buffer) {
        const parts = head ? splitStreams(buffer, streams) : [buffer];
        if (!parts) throw new Error('malformed multistream packet');
        queueMicrotask(() => {
          if (dec.state !== 'configured') return;
          let outs;
          try { outs = parts.map((part, k) => decoders[k].decodeFloat(new Uint8Array(part))); }
          catch (e) { onError(e); return; }
          if (!head) { onPcm(outs[0].buffer); return; }
          const frames = outs[0].length / (coupled ? 2 : 1);
          const pcm = new Float32Array(frames * channels);
          mapping.forEach((coded, c) => {
            if (coded === 255) return;
            const paired = coded < 2 * coupled;
            const out = outs[paired ? coded >> 1 : coded - coupled];
            for (let f = 0; f < frames; f++) pcm[f * channels + c] = paired ? out[2 * f + (coded & 1)] : out[f];
          });
          onPcm(pcm.buffer);
        });
      },
      close() {
        dec.state = 'closed';
        for (const d of decoders) { try { d.free(); } catch (e) { /* freed */ } }
      },
    };
    dec.ready = (async () => {
      if (!opusUrl) throw new Error('no AudioDecoder and no WASM decoder to fall back on');
      opusModule = opusModule || import(opusUrl);
      const opus = await opusModule;
      for (let k = 0; k < streams; k++) {
        decoders.push(await opus.createDecoder({ sampleRate: 48000, channels: head ? (k < coupled ? 2 : 1) : channels }));
      }
      if (dec.state === 'closed') dec.close();
      else dec.state = 'configured';
    })();
    return dec;
  }

  // A packet as the decoder takes it: a chunk for WebCodecs, the bytes for WASM.
  function packet(buffer, timestamp) {
    return typeof AudioDecoder === 'undefined' ? buffer : new EncodedAudioChunk({ type: 'key', timestamp, data: buffer });
  }

  function postPcm(pcm, ending) {
    if (pcmPort) pcmPort.postMessage(ending ? { audioData: pcm, quiet: true } : { audioData: pcm }, [pcm]);
    else self.postMessage({ type: 'decodedAudioData', pcmBuffer: pcm, quiet: ending }, [pcm]);
  }

  async function initializeDecoderInWorker() {
    if (decoderAudio && decoderAudio.state !== 'closed') {
      try { decoderAudio.close(); } catch (e) { /* ignore */ }
    }
    currentDecodeQueueSize = 0;
    endsSound.length = 0;
    quietAfter = 0;
    decoderUnavailable = false;
    const onError = (e) => {
      // A fatal decoder error is not re-initialized from here: a persistent
      // failure would spin. The page drives recovery with its 'reinitialize'
      // message, which also re-checks the codec configuration.
      console.error('[AudioWorker] AudioDecoder error:', e.message, e);
      currentDecodeQueueSize = Math.max(0, currentDecodeQueueSize -1);
      endsSound.shift();
      outputDone();
    };
    const onPcm = (pcm) => {
      currentDecodeQueueSize = Math.max(0, currentDecodeQueueSize - 1);
      postPcm(pcm, !!endsSound.shift());
      outputDone();
    };
    const failed = (reason) => {
      decoderAudio = null;
      decoderUnavailable = true;
      self.postMessage({ type: 'decoderInitFailed', reason });
    };
    if (typeof AudioDecoder === 'undefined') {
      const wasm = wasmDecoder(decoderConfig, onPcm, onError);
      decoderAudio = wasm;
      try {
        await wasm.ready;
        if (decoderAudio === wasm) self.postMessage({ type: 'decoderInitialized', wasm: true });
      } catch (e) {
        if (decoderAudio === wasm) failed(String((e && e.message) || e));
      }
      return;
    }
    const surround = decoderConfig.numberOfChannels > 2 && decoderConfig.description;
    decoderAudio = surround
      ? surroundDecoder(decoderConfig.description, decoderConfig.numberOfChannels, onPcm, onError)
      : new AudioDecoder({ output: handleDecodedAudioFrameInWorker, error: onError });
    try {
      const support = await AudioDecoder.isConfigSupported(
        surround ? { codec: 'opus', sampleRate: 48000, numberOfChannels: 2 } : decoderConfig);
      if (support.supported) {
        await decoderAudio.configure(decoderConfig);
        self.postMessage({ type: 'decoderInitialized' });
      } else {
        failed('configNotSupported');
      }
    } catch (e) {
      failed(e.message);
    }
  }

  async function handleDecodedAudioFrameInWorker(frame) {
    currentDecodeQueueSize = Math.max(0, currentDecodeQueueSize - 1);
    const ending = !!endsSound.shift();
    if (!frame || typeof frame.copyTo !== 'function' || typeof frame.allocationSize !== 'function' || typeof frame.close !== 'function') {
        if(frame && typeof frame.close === 'function') { try { frame.close(); } catch(e) { /* ignore */ } }
        outputDone();
        return;
    }
    let pcmDataArrayBuffer;
    try {
      const requiredByteLength = frame.allocationSize({ planeIndex: 0, format: 'f32' });
      if (requiredByteLength === 0) {
          try { frame.close(); } catch(e) { /* ignore */ }
          return;
      }
      pcmDataArrayBuffer = new ArrayBuffer(requiredByteLength);
      const pcmDataView = new Float32Array(pcmDataArrayBuffer);
      await frame.copyTo(pcmDataView, { planeIndex: 0, format: 'f32' });
      postPcm(pcmDataArrayBuffer, ending);
      pcmDataArrayBuffer = null;
    } catch (error) { /* console.error */ }
    finally {
      if (frame && typeof frame.close === 'function') {
        try { frame.close(); } catch (e) { /* ignore */ }
      }
      outputDone();
    }
  }

  self.onmessage = async (event) => {
    const { type, data } = event.data;
    switch (type) {
      case 'init':
        pipelineActive = data.initialPipelineStatus;
        if (data.channels) {
          decoderConfig.numberOfChannels = data.channels;
        }
        if (data.description) {
          decoderConfig.description = data.description;
        }
        if (data.opusUrl) opusUrl = data.opusUrl;
        await initializeDecoderInWorker();
        break;
      case 'quiet': forwardQuiet(); break;
      case 'decode':
        if (decoderAudio && decoderAudio.state === 'configured') {
          const chunk = packet(data.opusBuffer, data.timestamp || (performance.now() * 1000));
          try {
            if (currentDecodeQueueSize < 20) {
                 decoderAudio.decode(chunk); currentDecodeQueueSize++;
                 endsSound.push(!!data.quiet);
            }
          } catch (e) {
              currentDecodeQueueSize = Math.max(0, currentDecodeQueueSize - 1);
              if (decoderAudio.state === 'closed' || decoderAudio.state === 'unconfigured') await initializeDecoderInWorker();
          }
        } else if (!decoderUnavailable && (!decoderAudio || decoderAudio.state !== 'configuring')) {
          await initializeDecoderInWorker();
        }
        break;
      case 'reinitialize': await initializeDecoderInWorker(); break;
      case 'pcmPort': pcmPort = event.data.port; break;
      case 'audioIn':
        audioIn = event.data.port;
        audioIn.onmessage = (m) => {
          if (!decoderAudio || decoderAudio.state !== 'configured') return;
          const quiet = (new Uint8Array(m.data.buffer, 1, 1)[0] & ${lo}) !== 0;
          if (quiet && m.data.buffer.byteLength <= 2) { forwardQuiet(); return; }
          const frames = extractOpusFrames(m.data.buffer).filter((opus) => opus.byteLength);
          frames.forEach((opus, i) => {
            try {
              decoderAudio.decode(packet(opus, performance.now() * 1000));
              currentDecodeQueueSize++;
              endsSound.push(quiet && i === frames.length - 1);
            } catch (err) { /* a reconfiguring decoder drops the packet */ }
          });
        };
        break;
      case 'updatePipelineStatus': pipelineActive = data.isActive; break;
      case 'close':
        if (decoderAudio && decoderAudio.state !== 'closed') { try { decoderAudio.close(); } catch (e) { /* ignore */ } }
        decoderAudio = null; self.close(); break;
      default: break;
    }
  };
`,ul=`
  let encoder = null, tsUs = 0, active = true, wirePort = null, wasm = false;
  // One Opus packet out as a 0x02 frame.
  const send = (opus) => {
    if (!active) return;
    const buf = new ArrayBuffer(1 + opus.byteLength);
    const frame = new Uint8Array(buf);
    frame[0] = 0x02;
    frame.set(opus, 1);
    if (wirePort) wirePort.postMessage(buf, [buf]);
    else self.postMessage({ type: 'chunk', buffer: buf }, [buf]);
  };
  // libopus in WASM for an engine with no AudioEncoder: the settings the
  // WebCodecs path asks for, in its default 20 ms frames, which the worklet's
  // render quanta are gathered into here.
  const wasmEncoder = async (url) => {
    const opus = await import(url);
    const enc = await opus.createEncoder({ sampleRate: 24000, channels: 1, frameSize: 480,
      application: opus.Application.RestrictedLowDelay, bitrate: ${xt} });
    const frame = new Int16Array(enc.frameSize);
    let fill = 0;
    return {
      state: 'configured',
      encode(buffer) {
        const pcm = new Int16Array(buffer);
        for (let i = 0; i < pcm.length;) {
          const n = Math.min(frame.length - fill, pcm.length - i);
          frame.set(pcm.subarray(i, i + n), fill);
          fill += n;
          i += n;
          if (fill === frame.length) { fill = 0; send(enc.encode(frame)); }
        }
      },
      close() { this.state = 'closed'; enc.free(); },
    };
  };
  const onPcm = (buffer) => {
    if (!active || !encoder || encoder.state !== 'configured') return;
    if (!buffer || !(buffer instanceof ArrayBuffer) || buffer.byteLength === 0) return;
    if (wasm) { try { encoder.encode(buffer); } catch (err) {} return; }
    const numFrames = buffer.byteLength / 2;
    const audioData = new AudioData({ format: 's16', sampleRate: 24000, numberOfFrames: numFrames, numberOfChannels: 1, timestamp: tsUs, data: buffer });
    tsUs += Math.round(numFrames * 1e6 / 24000);
    try { encoder.encode(audioData); } catch (err) {}
    audioData.close();
  };
  self.onmessage = async (e) => {
    const m = e.data;
    if (m.type === 'pcmPort') { m.port.onmessage = (ev) => onPcm(ev.data); return; }
    if (m.type === 'wirePort') { wirePort = m.port; return; }
    if (m.type === 'init') {
      if (typeof AudioEncoder === 'undefined') {
        try {
          if (!m.opusUrl) throw new Error('no AudioEncoder and no WASM encoder to fall back on');
          const enc = await wasmEncoder(m.opusUrl);
          if (!active) { enc.close(); return; }
          encoder = enc;
          wasm = true;
          self.postMessage({ type: 'ready', wasm: true });
        } catch (err) { self.postMessage({ type: 'error', message: String(err && err.message) }); }
        return;
      }
      const base = { codec: 'opus', sampleRate: 24000, numberOfChannels: 1, bitrate: ${xt} };
      let cfg = { ...base, opus: { application: 'lowdelay' } };
      try { const s = await AudioEncoder.isConfigSupported(cfg); if (!s || !s.supported) cfg = base; } catch (err) { cfg = base; }
      try {
        encoder = new AudioEncoder({
          output: (chunk) => {
            const opus = new Uint8Array(chunk.byteLength);
            chunk.copyTo(opus);
            send(opus);
          },
          error: (err) => self.postMessage({ type: 'error', message: String(err && err.message) }),
        });
        encoder.configure(cfg);
        self.postMessage({ type: 'ready' });
      } catch (err) { self.postMessage({ type: 'error', message: String(err && err.message) }); }
      return;
    }
    if (m.type === 'pcm') { onPcm(m.buffer); return; }
    if (m.type === 'stop') { active = false; try { encoder && encoder.state !== 'closed' && encoder.close(); } catch (err) {} encoder = null; return; }
  };
`;function dl(e){try{navigator.audioSession&&navigator.audioSession.type!==e&&(navigator.audioSession.type=e)}catch{}}async function fl(e=!1){if(q){console.log(`Shared mode: Microphone capture blocked.`),Ee=!1,Hc();return}if(Ee||_t||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){Ee||=!1,Hc();return}let t={withdrawn:!1},n;try{n={audio:{deviceId:Ct?{exact:Ct}:void 0,sampleRate:24e3,channelCount:1,echoCancellation:!0,noiseSuppression:!0,autoGainControl:!0},video:!1},dl(`play-and-record`),_t=t;let e;try{e=await navigator.mediaDevices.getUserMedia(n)}finally{_t=null}if(t.withdrawn){e.getTracks().forEach(e=>e.stop()),dl(`playback`);return}gt=e;let r=gt.getAudioTracks();if(r.length>0){let e=r[0].getSettings();!Ct&&e.deviceId&&(Ct=e.deviceId)}L&&L.state!==`closed`&&await L.close(),L=new AudioContext({sampleRate:24e3});try{vt=L.createMediaStreamSource(gt)}catch(e){if(pe(e)!==`NotSupportedError`)throw e;await L.close(),L=new AudioContext,vt=L.createMediaStreamSource(gt),console.info(`[Main] Microphone captured at ${L.sampleRate} Hz and resampled to 24 kHz, the engine refusing a 24 kHz context.`)}L.state===`suspended`&&await L.resume(),await L.audioWorklet.addModule(z(`
class MicWorkletProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.SILENCE_THRESHOLD_CHUNKS = 300;
    this.silentChunkCounter = 0;
    this.isSending = true;
    // Resampling to 24 kHz: a Hann-windowed sinc low-pass under the new
    // Nyquist, then linear interpolation between its outputs.
    this.step = sampleRate / 24000;
    if (this.step !== 1) {
      const n = 31, cut = Math.min(0.5, 10800 / sampleRate);
      const taps = Array.from({ length: n }, (_, i) => {
        const x = i - (n - 1) / 2;
        const sinc = x === 0 ? 2 * cut : Math.sin(2 * Math.PI * cut * x) / (Math.PI * x);
        return sinc * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / (n - 1)));
      });
      const sum = taps.reduce((a, b) => a + b, 0);
      this.taps = Float32Array.from(taps, (t) => t / sum);
      this.history = new Float32Array(n);
      this.prev = 0;
      this.at = 1;
    }
    // The encode worker's own line in: capture then reaches it whatever the
    // page's thread is doing. Until it is handed over, the page relays.
    this.out = this.port;
    this.port.onmessage = (e) => {
      if (e.data && e.data.port) this.out = e.data.port;
    };
  }
  resample(input) {
    const out = [];
    const h = this.history, taps = this.taps;
    for (let i = 0; i < input.length; i++) {
      h.copyWithin(0, 1);
      h[h.length - 1] = input[i];
      let y = 0;
      for (let k = 0; k < h.length; k++) y += taps[k] * h[k];
      for (; this.at <= 1; this.at += this.step) out.push(this.prev + (y - this.prev) * this.at);
      this.at -= 1;
      this.prev = y;
    }
    return out;
  }
  process(inputs, outputs, parameters) {
    const input = inputs[0];
    if (input && input[0]) {
      const inputChannelData = this.step === 1 ? input[0] : this.resample(input[0]);
      const int16Array = Int16Array.from(inputChannelData, x => x * 32767);
      const isCurrentChunkSilent = int16Array.every(item => item === 0);
      if (!isCurrentChunkSilent) {
        this.isSending = true;
        this.silentChunkCounter = 0;
      } else {
        this.silentChunkCounter++;
      }
      if (this.silentChunkCounter >= this.SILENCE_THRESHOLD_CHUNKS) {
        this.isSending = false;
      }
      if (this.isSending) {
        this.out.postMessage(int16Array.buffer, [int16Array.buffer]);
      }
    }
    return true;
  }
}
registerProcessor('mic-worklet-processor', MicWorkletProcessor);
`)),yt=new AudioWorkletNode(L,`mic-worklet-processor`);let i=URL.createObjectURL(new Blob([ul],{type:`application/javascript`}));if(bt=new Worker(i),URL.revokeObjectURL(i),bt.onmessage=e=>{let t=e.data;if(t.type===`chunk`){if(!(m&&m.readyState===WebSocket.OPEN&&Ee))return;try{m.send(t.buffer)}catch(e){console.error(`Error sending mic Opus:`,e)}}else t.type===`ready`&&t.wasm?console.log(`[Main] Microphone encodes Opus on libopus in WASM, the engine having no AudioEncoder.`):t.type===`error`&&console.error(`Mic AudioEncoder error:`,t.message)},bt.onerror=e=>console.error(`Mic encode worker error:`,e&&e.message),bt.postMessage({type:`init`,opusUrl:sl()}),m&&m.connectSend){let e=new MessageChannel;yt.port.postMessage({port:e.port1},[e.port1]),bt.postMessage({type:`pcmPort`,port:e.port2},[e.port2]);let t=new MessageChannel;bt.postMessage({type:`wirePort`,port:t.port1},[t.port1]),m.connectSend(t.port2)}yt.port.onmessage=e=>{let t=e.data;if(bt&&Ee&&t&&t instanceof ArrayBuffer&&t.byteLength!==0)try{bt.postMessage({type:`pcm`,buffer:t},[t])}catch(e){console.error(`Mic PCM forward error:`,e)}},yt.port.onmessageerror=e=>console.error(`Error from mic worklet:`,e),vt.connect(yt),Ee=!0,Hc()}catch(n){console.error(`Failed to start microphone capture:`,n),!e&&!t.withdrawn?alert(`Microphone error: ${String(pe(n))} - ${String(ue(n))}`):Je(n)&&(ct=!0),pl(),dl(`playback`)}}function pl(){if(_t&&(_t.withdrawn=!0),!Ee&&!gt&&!L)Ee&&(Ee=!1,Hc());else{if(gt&&=(gt.getTracks().forEach(e=>e.stop()),null),yt){yt.port.onmessage=null,yt.port.onmessageerror=null;try{yt.disconnect()}catch{}yt=null}if(bt){try{bt.postMessage({type:`stop`})}catch{}try{bt.terminate()}catch{}bt=null}if(vt){try{vt.disconnect()}catch{}vt=null}L&&(L.state===`closed`?L=null:L.close().catch(e=>console.error(`Error closing mic AudioContext:`,e)).finally(()=>L=null)),dl(`playback`),Ee&&(Ee=!1,Hc())}}let ml=0;function hl(e=!1){q||F||(F=new Zi({encoderPreference:ut,bitrate:dt,sendFrame:(e,t,n,r,i)=>{if(!(m&&m.readyState===WebSocket.OPEN&&N))return;let a=new ArrayBuffer(3+n.byteLength),o=new Uint8Array(a);o[0]=6,o[1]=e,o[2]=+!!t|((r||0)/90&3)<<1|(i?8:0),o.set(n,3);try{ml=a.byteLength,m.send(a)}catch(e){console.error(`Error sending webcam frame:`,e)}},canSend:()=>!m||m.bufferedAmount<=Math.max(F.bitrate/8*250/1e3,ml),onStateChange:e=>{N=e,Hc()},onError:t=>{console.error(`Webcam capture error:`,t),e?Je(t)&&(lt=!0):alert(`Webcam error: ${t.name||`Error`} - ${t.message||t}`),gl()}}),m&&m.connectWebcam&&F.setWireProvider(()=>{if(!m||!m.connectWebcam)return null;let e=new MessageChannel;return m.connectWebcam(e.port2),e.port1}),F.start(null))}function gl(){F&&=(F.stop(),null),N&&(N=!1,Hc())}function _l(){Tt&&=(clearInterval(Tt),null),Et&&=(clearInterval(Et),null),_c(),Oc(),tl(),window.isCleaningUp||(window.isCleaningUp=!0,console.log(`Cleanup: Starting cleanup process...`),q||(pl(),gl()),m&&(m.onopen=null,m.onmessage=null,m.onerror=null,m.onclose=null,(m.readyState===WebSocket.OPEN||m.readyState===WebSocket.CONNECTING)&&m.close(),m=null,window.selkiesTransport=null,Co=!1),y&&(y.state!==`closed`&&y.close().catch(e=>console.error(`Cleanup error:`,e)),y=null,Rc(),se=null,S=null,window.currentAudioBufferSize=0,s&&=(s.postMessage({type:`close`}),s.terminate(),null)),il(),Hs(),Ct=null,wt=null,Si=`connecting`,Ci=``,Ji=!1,Xi=!1,X&&(X.textContent=`Connecting...`),X&&X.classList.remove(`hidden`),oa&&oa.classList.remove(`hidden`),sa&&(sa.style.cursor=`auto`),k=!0,M=!0,Ee=!1,nt.clear(),rt=!1,at=!1,window.fps=0,ta=0,aa=performance.now(),console.log(`Cleanup: Finished cleanup process.`),window.isCleaningUp=!1)}function vl(e=`unknown`){if(console.log(`Performing server-initiated video reset. Reason: ${e}. Current lastReceivedVideoFrameId before reset: ${Ae}`),Ae=-1,Xs=null,Me=-1,m&&typeof m.resetVideoAck==`function`&&m.resetVideoAck(),console.log(`  Reset lastReceivedVideoFrameId to ${Ae}.`),il(),rn(U)&&Hs(),So&&(So=!1,vo=null,yo=0,bo=0,xo=null,Vo()),u&&l&&!rn(U))try{u.setTransform(1,0,0,1,0,0),u.clearRect(0,0,l.width,l.height),console.log(`  Cleared canvas during server-initiated reset.`)}catch(e){console.error(`  Error clearing canvas during server-initiated reset:`,e)}}function yl(e){m&&m.readyState===WebSocket.OPEN&&(m.send(`LOST_FRAME ${e}`),Ai.lost++)}let bl=0;function xl(){if(fs)return;let e=performance.now();e-bl<(q?1500:500)||(bl=e,m&&m.readyState===WebSocket.OPEN&&(m.send(`REQUEST_KEYFRAME`),Ai.keyframes++))}function Sl(){if(vo=null,yo=0,bo=0,xo=null,So=!1,$)try{$.postMessage({type:`closeDecoder`})}catch{}Hs(),bl=0,xl()}function Cl(e,t){if(e.name===`QuotaExceededError`||e.message&&e.message.includes(`reclaimed`)){console.warn(`[initiateFallback] Ignoring soft error (Context: ${t}): Codec reclaimed by browser. Waiting for tab focus to re-initialize.`);return}if(!jr&&!window.isFallingBack&&U!==`jpeg`){jr=!0,Mr=Pr=performance.now(),console.warn(`[initiateFallback] Decoder error (Context: ${t}); retrying on software decode.`,e),Lr(!0,`decoder error (${t}: ${e&&e.message||e})`),Sl();return}if(performance.now()-Mr<Nr){console.warn(`[initiateFallback] Ignoring decoder error (Context: ${t}) from the decoders the software switch replaced.`);return}let n=i(U);if(!q&&rn(U)&&n!==`h264`){if(ds)return;if(Cs(`${n} (refused at decode)`,n),ds){jr=!1,Lr(!1),Hs();return}}if(Ar&&!window.isFallingBack&&!(Ve>Pr))console.warn(`[initiateFallback] Software decode put out no frame (Context: ${t}); leaving the choice of decoder to the browser.`,e),Lr(!1),Mr=performance.now(),Sl();else if(console.error(`FATAL DECODER ERROR (Context: ${t}).`,e),!window.isFallingBack){if(window.isFallingBack=!0,Lr(!1),m&&m.readyState===WebSocket.OPEN&&(m.onclose=null,m.close()),Tt&&=(clearInterval(Tt),null),q)console.log(`Shared client fallback: Reloading page to re-sync with the stream.`),X&&(X.textContent=`A video error occurred. Reloading to re-sync with the stream...`,X.classList.remove(`hidden`));else{let n=parseInt(window.localStorage.getItem(Br)||`0`);n++,Er(Br,n.toString());let r=`decoder crash ${n} in this browser (${t}: ${e&&e.message||e})`,i=null;n>=3?i=`jpeg`:U===`jpeg`?Er(Br,`0`):i=`h264enc`,i&&Ea(i,r),Oa(r),console.log(`Primary client fallback, ${r}: this tab reloads on safe defaults${i?` and the ${i} encoder`:``}.`),X&&(X.textContent=`A critical video error occurred. Resetting to default settings and reloading...`,X.classList.remove(`hidden`))}setTimeout(()=>{window.location.reload()},3e3)}}function wl(){return Vs(),window.isSecureContext?(window.VideoDecoder===void 0?(console.warn(`VideoDecoder API unavailable: the stream is pinned to the jpeg encoder.`),Tl()):console.log(`Pre-flight checks passed: Secure context and VideoDecoder API are available.`),!0):(console.error(`FATAL: Not in a secure context. WebCodecs require HTTPS.`),X&&(X.textContent=`Error: This application requires a secure connection (HTTPS). Please check the URL.`,X.classList.remove(`hidden`)),oa&&oa.classList.add(`hidden`),!1)}function Tl(){U=`jpeg`,Ea(`jpeg`,`no WebCodecs VideoDecoder`)}window.addEventListener(`beforeunload`,_l),window.webrtcInput=null}var mo=`webrtc`,ho=`websockets`,go=window.location.origin+window.location.pathname,_o=Re(),vo=e=>`${_o}_${e}`,yo=(e,t)=>{try{localStorage.setItem(e,t)}catch(t){console.warn(`Selkies: could not persist '${e}' to localStorage:`,t)}};(function(){try{if(typeof localStorage>`u`)return;let e=``;for(let t=0;t<go.length;t++){let n=go.charCodeAt(t);e+=n>=46&&n<=95||n>=97&&n<=122?go[t]:`_`}let t=e+`?`,n=[];for(let e=0;e<localStorage.length;e++){let r=localStorage.key(e);r&&r.startsWith(t)&&n.push(r)}if(n.forEach(e=>localStorage.removeItem(e)),n.length&&console.log(`Selkies: removed ${n.length} stale token-scoped localStorage keys.`),e===_o)return;let r=`${_o}_storage_key_migrated`;if(localStorage.getItem(r)!==null)return;let i=`${e}_`,a=`${_o}_`,o=[];for(let e=0;e<localStorage.length;e++){let t=localStorage.key(e);t!==null&&o.push(t)}let s=o.some(e=>e.startsWith(a)),c=o.filter(e=>e.startsWith(i));if(!s&&c.length>0){for(let e of c){let t=a+e.slice(i.length);if(localStorage.getItem(t)===null){let n=localStorage.getItem(e);n!==null&&yo(t,n)}}console.log(`Migrated ${c.length} setting(s) from old storage prefix "${i}" to "${a}".`)}yo(r,`1`)}catch(e){console.warn(`Storage key migration skipped due to error:`,e)}})();var bo=null;function xo(){let e=typeof window<`u`&&window.__SELKIES_STREAMING_MODE__?window.__SELKIES_STREAMING_MODE__:void 0,t=localStorage.getItem(vo(`stream_mode`)),n=e||t||ho;return console.log(`Streaming mode determined to be: ${n}`),n}function So(e){if(e.origin!==window.location.origin)return;let t=e.data;if(t.mode!==void 0&&t.type===`mode`){if(![mo,ho].includes(t.mode))return;console.log(`Switching streaming mode to: ${t.mode}`),yo(vo(`stream_mode`),t.mode),setTimeout(()=>{window.location.reload()},2e3)}}function Co(e){switch(yo(vo(`stream_mode`),e),e){case mo:bo=Ja(),bo.initialize();break;case ho:bo=po();break;default:throw Error(`Invalid client mode: ${e} received, aborting`)}}typeof window<`u`&&(window.addEventListener(`message`,So),window.selkiesCoreInitialize=function(){Xe(),Co(xo())}),typeof window<`u`&&!window.__SELKIES_DEFER_INITIALIZATION&&window.selkiesCoreInitialize();