import{b as j}from"./chunks/chunk-RBEQEKGB.js";import{a as S,b as r,c as Y,d as ue,e as I}from"./chunks/chunk-ZIDGRTLB.js";var G=S(ue(),1),se=S(Y(),1);var Z=`#version 300 es
precision mediump float;

layout(location = 0) in vec4 a_position;

uniform vec2 u_resolution;
uniform float u_pixelRatio;
uniform float u_imageAspectRatio;
uniform float u_originX;
uniform float u_originY;
uniform float u_worldWidth;
uniform float u_worldHeight;
uniform float u_fit;
uniform float u_scale;
uniform float u_rotation;
uniform float u_offsetX;
uniform float u_offsetY;

out vec2 v_objectUV;
out vec2 v_objectBoxSize;
out vec2 v_responsiveUV;
out vec2 v_responsiveBoxGivenSize;
out vec2 v_patternUV;
out vec2 v_patternBoxSize;
out vec2 v_imageUV;

vec3 getBoxSize(float boxRatio, vec2 givenBoxSize) {
  vec2 box = vec2(0.);
  // fit = none
  box.x = boxRatio * min(givenBoxSize.x / boxRatio, givenBoxSize.y);
  float noFitBoxWidth = box.x;
  if (u_fit == 1.) { // fit = contain
    box.x = boxRatio * min(u_resolution.x / boxRatio, u_resolution.y);
  } else if (u_fit == 2.) { // fit = cover
    box.x = boxRatio * max(u_resolution.x / boxRatio, u_resolution.y);
  }
  box.y = box.x / boxRatio;
  return vec3(box, noFitBoxWidth);
}

void main() {
  gl_Position = a_position;

  vec2 uv = gl_Position.xy * .5;
  vec2 boxOrigin = vec2(.5 - u_originX, u_originY - .5);
  vec2 givenBoxSize = vec2(u_worldWidth, u_worldHeight);
  givenBoxSize = max(givenBoxSize, vec2(1.)) * u_pixelRatio;
  float r = u_rotation * 3.14159265358979323846 / 180.;
  mat2 graphicRotation = mat2(cos(r), sin(r), -sin(r), cos(r));
  vec2 graphicOffset = vec2(-u_offsetX, u_offsetY);


  // ===================================================

  float fixedRatio = 1.;
  vec2 fixedRatioBoxGivenSize = vec2(
  (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
  (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
  );

  v_objectBoxSize = getBoxSize(fixedRatio, fixedRatioBoxGivenSize).xy;
  vec2 objectWorldScale = u_resolution.xy / v_objectBoxSize;

  v_objectUV = uv;
  v_objectUV *= objectWorldScale;
  v_objectUV += boxOrigin * (objectWorldScale - 1.);
  v_objectUV += graphicOffset;
  v_objectUV /= u_scale;
  v_objectUV = graphicRotation * v_objectUV;

  // ===================================================

  v_responsiveBoxGivenSize = vec2(
  (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
  (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
  );
  float responsiveRatio = v_responsiveBoxGivenSize.x / v_responsiveBoxGivenSize.y;
  vec2 responsiveBoxSize = getBoxSize(responsiveRatio, v_responsiveBoxGivenSize).xy;
  vec2 responsiveBoxScale = u_resolution.xy / responsiveBoxSize;

  #ifdef ADD_HELPERS
  v_responsiveHelperBox = uv;
  v_responsiveHelperBox *= responsiveBoxScale;
  v_responsiveHelperBox += boxOrigin * (responsiveBoxScale - 1.);
  #endif

  v_responsiveUV = uv;
  v_responsiveUV *= responsiveBoxScale;
  v_responsiveUV += boxOrigin * (responsiveBoxScale - 1.);
  v_responsiveUV += graphicOffset;
  v_responsiveUV /= u_scale;
  v_responsiveUV.x *= responsiveRatio;
  v_responsiveUV = graphicRotation * v_responsiveUV;
  v_responsiveUV.x /= responsiveRatio;

  // ===================================================

  float patternBoxRatio = givenBoxSize.x / givenBoxSize.y;
  vec2 patternBoxGivenSize = vec2(
  (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
  (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
  );
  patternBoxRatio = patternBoxGivenSize.x / patternBoxGivenSize.y;

  vec3 boxSizeData = getBoxSize(patternBoxRatio, patternBoxGivenSize);
  v_patternBoxSize = boxSizeData.xy;
  float patternBoxNoFitBoxWidth = boxSizeData.z;
  vec2 patternBoxScale = u_resolution.xy / v_patternBoxSize;

  v_patternUV = uv;
  v_patternUV += graphicOffset / patternBoxScale;
  v_patternUV += boxOrigin;
  v_patternUV -= boxOrigin / patternBoxScale;
  v_patternUV *= u_resolution.xy;
  v_patternUV /= u_pixelRatio;
  if (u_fit > 0.) {
    v_patternUV *= (patternBoxNoFitBoxWidth / v_patternBoxSize.x);
  }
  v_patternUV /= u_scale;
  v_patternUV = graphicRotation * v_patternUV;
  v_patternUV += boxOrigin / patternBoxScale;
  v_patternUV -= boxOrigin;
  // x100 is a default multiplier between vertex and fragmant shaders
  // we use it to avoid UV presision issues
  v_patternUV *= .01;

  // ===================================================

  vec2 imageBoxSize;
  if (u_fit == 1.) { // contain
    imageBoxSize.x = min(u_resolution.x / u_imageAspectRatio, u_resolution.y) * u_imageAspectRatio;
  } else if (u_fit == 2.) { // cover
    imageBoxSize.x = max(u_resolution.x / u_imageAspectRatio, u_resolution.y) * u_imageAspectRatio;
  } else {
    imageBoxSize.x = min(10.0, 10.0 / u_imageAspectRatio * u_imageAspectRatio);
  }
  imageBoxSize.y = imageBoxSize.x / u_imageAspectRatio;
  vec2 imageBoxScale = u_resolution.xy / imageBoxSize;

  v_imageUV = uv;
  v_imageUV *= imageBoxScale;
  v_imageUV += boxOrigin * (imageBoxScale - 1.);
  v_imageUV += graphicOffset;
  v_imageUV /= u_scale;
  v_imageUV.x *= u_imageAspectRatio;
  v_imageUV = graphicRotation * v_imageUV;
  v_imageUV.x /= u_imageAspectRatio;

  v_imageUV += .5;
  v_imageUV.y = 1. - v_imageUV.y;
}`;var K=1920*1080*4,E=class{constructor(e,o,i,s,n=0,a=0,l=2,m=K,g=[]){r(this,"parentElement");r(this,"canvasElement");r(this,"gl");r(this,"program",null);r(this,"uniformLocations",{});r(this,"fragmentShader");r(this,"rafId",null);r(this,"lastRenderTime",0);r(this,"currentFrame",0);r(this,"speed",0);r(this,"currentSpeed",0);r(this,"providedUniforms");r(this,"mipmaps",[]);r(this,"hasBeenDisposed",!1);r(this,"resolutionChanged",!0);r(this,"textures",new Map);r(this,"minPixelRatio");r(this,"maxPixelCount");r(this,"isSafari",me());r(this,"uniformCache",{});r(this,"textureUnitMap",new Map);r(this,"ownerDocument");r(this,"initProgram",()=>{let e=pe(this.gl,Z,this.fragmentShader);e&&(this.program=e,this.gl.useProgram(e))});r(this,"setupPositionAttribute",()=>{let e=this.gl.getAttribLocation(this.program,"a_position"),o=this.gl.createBuffer();this.gl.bindBuffer(this.gl.ARRAY_BUFFER,o);let i=[-1,-1,1,-1,-1,1,-1,1,1,-1,1,1];this.gl.bufferData(this.gl.ARRAY_BUFFER,new Float32Array(i),this.gl.STATIC_DRAW),this.gl.enableVertexAttribArray(e),this.gl.vertexAttribPointer(e,2,this.gl.FLOAT,!1,0,0)});r(this,"setupUniforms",()=>{let e={u_time:this.gl.getUniformLocation(this.program,"u_time"),u_pixelRatio:this.gl.getUniformLocation(this.program,"u_pixelRatio"),u_resolution:this.gl.getUniformLocation(this.program,"u_resolution")};Object.entries(this.providedUniforms).forEach(([o,i])=>{if(e[o]=this.gl.getUniformLocation(this.program,o),i instanceof HTMLImageElement){let s=`${o}AspectRatio`;e[s]=this.gl.getUniformLocation(this.program,s)}}),this.uniformLocations=e});r(this,"renderScale",1);r(this,"parentWidth",0);r(this,"parentHeight",0);r(this,"parentDevicePixelWidth",0);r(this,"parentDevicePixelHeight",0);r(this,"devicePixelsSupported",!1);r(this,"intersectionObserver",null);r(this,"isInViewport",!0);r(this,"resizeObserver",null);r(this,"setupResizeObserver",()=>{this.resizeObserver=new ResizeObserver(([e])=>{if(e?.borderBoxSize[0]){let o=e.devicePixelContentBoxSize?.[0];o!==void 0&&(this.devicePixelsSupported=!0,this.parentDevicePixelWidth=o.inlineSize,this.parentDevicePixelHeight=o.blockSize),this.parentWidth=e.borderBoxSize[0].inlineSize,this.parentHeight=e.borderBoxSize[0].blockSize}this.handleResize()}),this.resizeObserver.observe(this.canvasElement)});r(this,"setupIntersectionObserver",()=>{let e=this.ownerDocument.defaultView;e?.IntersectionObserver&&(this.intersectionObserver=new e.IntersectionObserver(([o])=>{this.isInViewport=o?.isIntersecting??!0,this.updateCurrentSpeed()}),this.intersectionObserver.observe(this.parentElement))});r(this,"handleVisualViewportChange",()=>{this.resizeObserver?.disconnect(),this.setupResizeObserver()});r(this,"handleResize",()=>{let e=0,o=0,i=Math.max(1,window.devicePixelRatio),s=visualViewport?.scale??1;if(this.devicePixelsSupported){let f=Math.max(1,this.minPixelRatio/i);e=this.parentDevicePixelWidth*f*s,o=this.parentDevicePixelHeight*f*s}else{let f=Math.max(i,this.minPixelRatio)*s;if(this.isSafari){let d=fe(this.ownerDocument);f*=Math.max(1,d)}e=Math.round(this.parentWidth)*f,o=Math.round(this.parentHeight)*f}let n=Math.sqrt(this.maxPixelCount)/Math.sqrt(e*o),a=Math.min(1,n),l=Math.round(e*a),m=Math.round(o*a),g=l/Math.round(this.parentWidth);(this.canvasElement.width!==l||this.canvasElement.height!==m||this.renderScale!==g)&&(this.renderScale=g,this.canvasElement.width=l,this.canvasElement.height=m,this.resolutionChanged=!0,this.gl.viewport(0,0,this.gl.canvas.width,this.gl.canvas.height),this.render(performance.now()))});r(this,"render",e=>{if(this.hasBeenDisposed)return;if(this.program===null){console.warn("Tried to render before program or gl was initialized");return}let o=e-this.lastRenderTime;this.lastRenderTime=e,this.currentSpeed!==0&&(this.currentFrame+=o*this.currentSpeed),this.gl.clear(this.gl.COLOR_BUFFER_BIT),this.gl.uniform1f(this.uniformLocations.u_time,this.currentFrame*.001),this.resolutionChanged&&(this.gl.uniform2f(this.uniformLocations.u_resolution,this.gl.canvas.width,this.gl.canvas.height),this.gl.uniform1f(this.uniformLocations.u_pixelRatio,this.renderScale),this.resolutionChanged=!1),this.gl.drawArrays(this.gl.TRIANGLES,0,6),this.currentSpeed!==0?this.requestRender():this.rafId=null});r(this,"requestRender",()=>{this.rafId!==null&&cancelAnimationFrame(this.rafId),this.rafId=requestAnimationFrame(this.render)});r(this,"setTextureUniform",(e,o)=>{if(!o.complete||o.naturalWidth===0)throw new Error(`Paper Shaders: image for uniform ${e} must be fully loaded`);let{texture:i,textureUnit:s}=this.createTexture(e);this.gl.texImage2D(this.gl.TEXTURE_2D,0,this.gl.RGBA,this.gl.RGBA,this.gl.UNSIGNED_BYTE,o),this.mipmaps.includes(e)&&(this.gl.generateMipmap(this.gl.TEXTURE_2D),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_MIN_FILTER,this.gl.LINEAR_MIPMAP_LINEAR));let n=this.gl.getError();if(n!==this.gl.NO_ERROR||i===null){console.error("Paper Shaders: WebGL error when uploading texture:",n);return}this.textures.set(e,i);let a=this.uniformLocations[e];if(a){this.gl.uniform1i(a,s);let l=`${e}AspectRatio`,m=this.uniformLocations[l];if(m){let g=o.naturalWidth/o.naturalHeight;this.gl.uniform1f(m,g)}}});r(this,"createTexture",e=>{let o=this.textures.get(e);o&&this.gl.deleteTexture(o),this.textureUnitMap.has(e)||this.textureUnitMap.set(e,this.textureUnitMap.size);let i=this.textureUnitMap.get(e);this.gl.activeTexture(this.gl.TEXTURE0+i);let s=this.gl.createTexture();return this.gl.bindTexture(this.gl.TEXTURE_2D,s),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_WRAP_S,this.gl.CLAMP_TO_EDGE),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_WRAP_T,this.gl.CLAMP_TO_EDGE),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_MIN_FILTER,this.gl.LINEAR),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_MAG_FILTER,this.gl.LINEAR),{texture:s,textureUnit:i}});r(this,"areUniformValuesEqual",(e,o)=>e===o?!0:Array.isArray(e)&&Array.isArray(o)&&e.length===o.length?e.every((i,s)=>this.areUniformValuesEqual(i,o[s])):!1);r(this,"setUniformValues",e=>{Object.entries(e).forEach(([o,i])=>{let s=i;if(i instanceof HTMLImageElement&&(s=`${i.src.slice(0,200)}|${i.naturalWidth}x${i.naturalHeight}`),this.areUniformValuesEqual(this.uniformCache[o],s))return;this.uniformCache[o]=s;let n=this.uniformLocations[o];if(!n){console.warn(`Uniform location for ${o} not found`);return}if(i instanceof HTMLImageElement)this.setTextureUniform(o,i);else if(Array.isArray(i)){let a=null,l=null;if(i[0]!==void 0&&Array.isArray(i[0])){let m=i[0].length;if(i.every(g=>g.length===m))a=i.flat(),l=m;else{console.warn(`All child arrays must be the same length for ${o}`);return}}else a=i,l=a.length;switch(l){case 2:this.gl.uniform2fv(n,a);break;case 3:this.gl.uniform3fv(n,a);break;case 4:this.gl.uniform4fv(n,a);break;case 9:this.gl.uniformMatrix3fv(n,!1,a);break;case 16:this.gl.uniformMatrix4fv(n,!1,a);break;default:console.warn(`Unsupported uniform array length: ${l}`)}}else typeof i=="number"?this.gl.uniform1f(n,i):typeof i=="boolean"?this.gl.uniform1i(n,i?1:0):console.warn(`Unsupported uniform type for ${o}: ${typeof i}`)})});r(this,"getCurrentFrame",()=>this.currentFrame);r(this,"setFrame",e=>{this.currentFrame=e,this.lastRenderTime=performance.now(),this.renderUnlessAnimating()});r(this,"setSpeed",(e=1)=>{this.speed=e,this.updateCurrentSpeed()});r(this,"updateCurrentSpeed",()=>{this.setCurrentSpeed(this.ownerDocument.hidden||!this.isInViewport?0:this.speed)});r(this,"setCurrentSpeed",e=>{this.currentSpeed=e,this.rafId===null&&e!==0&&(this.lastRenderTime=performance.now(),this.rafId=requestAnimationFrame(this.render)),this.rafId!==null&&e===0&&(cancelAnimationFrame(this.rafId),this.rafId=null)});r(this,"setMaxPixelCount",(e=K)=>{this.maxPixelCount=e,this.handleResize()});r(this,"setMinPixelRatio",(e=2)=>{this.minPixelRatio=e,this.handleResize()});r(this,"setUniforms",e=>{this.setUniformValues(e),this.providedUniforms={...this.providedUniforms,...e},this.renderUnlessAnimating()});r(this,"renderUnlessAnimating",()=>{this.rafId===null&&this.render(performance.now())});r(this,"handleDocumentVisibilityChange",()=>{this.updateCurrentSpeed()});r(this,"dispose",()=>{this.hasBeenDisposed=!0,this.rafId!==null&&(cancelAnimationFrame(this.rafId),this.rafId=null),this.gl&&this.program&&(this.textures.forEach(e=>{this.gl.deleteTexture(e)}),this.textures.clear(),this.gl.deleteProgram(this.program),this.program=null,this.gl.bindBuffer(this.gl.ARRAY_BUFFER,null),this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER,null),this.gl.bindRenderbuffer(this.gl.RENDERBUFFER,null),this.gl.bindFramebuffer(this.gl.FRAMEBUFFER,null),this.gl.getError()),this.gl.getExtension("WEBGL_lose_context")?.loseContext(),this.resizeObserver&&(this.resizeObserver.disconnect(),this.resizeObserver=null),this.intersectionObserver&&(this.intersectionObserver.disconnect(),this.intersectionObserver=null),visualViewport?.removeEventListener("resize",this.handleVisualViewportChange),this.ownerDocument.removeEventListener("visibilitychange",this.handleDocumentVisibilityChange),this.uniformLocations={},this.canvasElement.remove(),delete this.parentElement.paperShaderMount});if(e?.nodeType===1)this.parentElement=e;else throw new Error("Paper Shaders: parent element must be an HTMLElement");if(this.ownerDocument=e.ownerDocument,!this.ownerDocument.querySelector("style[data-paper-shader]")){let b=this.ownerDocument.createElement("style");b.innerHTML=he,b.setAttribute("data-paper-shader",""),this.ownerDocument.head.prepend(b)}let f=this.ownerDocument.createElement("canvas");this.canvasElement=f,this.parentElement.prepend(f),this.fragmentShader=o,this.providedUniforms=i,this.mipmaps=g,this.currentFrame=a,this.minPixelRatio=l,this.maxPixelCount=m;let d=f.getContext("webgl2",{antialias:!1,depth:!1,stencil:!1,...s});if(!d)throw new Error("Paper Shaders: WebGL is not supported in this browser");this.gl=d,this.gl.pixelStorei(this.gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),this.initProgram(),this.setupPositionAttribute(),this.setupUniforms(),this.setUniformValues(this.providedUniforms),this.setupResizeObserver(),visualViewport?.addEventListener("resize",this.handleVisualViewportChange),this.setupIntersectionObserver(),this.setSpeed(n),this.parentElement.setAttribute("data-paper-shader",""),this.parentElement.paperShaderMount=this,this.ownerDocument.addEventListener("visibilitychange",this.handleDocumentVisibilityChange)}};function Q(t,e,o){let i=t.createShader(e);return i?(t.shaderSource(i,o),t.compileShader(i),t.getShaderParameter(i,t.COMPILE_STATUS)?i:(console.error("An error occurred compiling the shaders: "+t.getShaderInfoLog(i)),t.deleteShader(i),null)):null}function pe(t,e,o){let i=t.getShaderPrecisionFormat(t.FRAGMENT_SHADER,t.MEDIUM_FLOAT),s=i?i.precision:null;s&&s<23&&(e=e.replace(/precision\s+(lowp|mediump)\s+float;/g,"precision highp float;"),o=o.replace(/precision\s+(lowp|mediump)\s+float/g,"precision highp float").replace(/\b(uniform|varying|attribute)\s+(lowp|mediump)\s+(\w+)/g,"$1 highp $3"));let n=Q(t,t.VERTEX_SHADER,e),a=Q(t,t.FRAGMENT_SHADER,o);if(!n||!a)return null;let l=t.createProgram();return l?(t.attachShader(l,n),t.attachShader(l,a),t.linkProgram(l),t.getProgramParameter(l,t.LINK_STATUS)?(t.detachShader(l,n),t.detachShader(l,a),t.deleteShader(n),t.deleteShader(a),l):(console.error("Unable to initialize the shader program: "+t.getProgramInfoLog(l)),t.deleteProgram(l),t.deleteShader(n),t.deleteShader(a),null)):null}var he=`@layer paper-shaders {
  :where([data-paper-shader]) {
    isolation: isolate;
    position: relative;

    & > canvas {
      contain: strict;
      display: block;
      position: absolute;
      inset: 0;
      z-index: -1;
      width: 100%;
      height: 100%;
      border-radius: inherit;
      corner-shape: inherit;
    }
  }
}`;function me(){let t=navigator.userAgent.toLowerCase();return t.includes("safari")&&!t.includes("chrome")&&!t.includes("android")}function fe(t){let e=visualViewport?.scale??1,o=visualViewport?.width??window.innerWidth,i=window.innerWidth-t.documentElement.clientWidth,s=e*o+i,n=outerWidth/s,a=Math.round(100*n);return a%5===0?a/100:a===33?1/3:a===67?2/3:a===133?4/3:n}var J=`
#define TWO_PI 6.28318530718
#define PI 3.14159265358979323846
`,ee=`
vec2 rotate(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}
`;var te=`
  color += 1. / 256. * (fract(sin(dot(.014 * gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453123) - .5);
`,oe=`
vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
    -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1;
  i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
    + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy),
      dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
`;var k=`#version 300 es
precision mediump float;

uniform sampler2D u_image;

uniform vec2 u_resolution;
uniform float u_time;

uniform vec4 u_colorBack;
uniform vec4 u_colorTint;

uniform float u_softness;
uniform float u_repetition;
uniform float u_shiftRed;
uniform float u_shiftBlue;
uniform float u_distortion;
uniform float u_contour;
uniform float u_angle;

uniform float u_shape;
uniform bool u_isImage;

in vec2 v_objectUV;
in vec2 v_responsiveUV;
in vec2 v_responsiveBoxGivenSize;
in vec2 v_imageUV;

out vec4 fragColor;

${J}
${ee}
${oe}

float getColorChanges(float c1, float c2, float stripe_p, vec3 w, float blur, float bump, float tint) {

  float ch = mix(c2, c1, smoothstep(.0, 2. * blur, stripe_p));

  float border = w[0];
  ch = mix(ch, c2, smoothstep(border, border + 2. * blur, stripe_p));

  if (u_isImage == true) {
    bump = smoothstep(.2, .8, bump);
  }
  border = w[0] + .4 * (1. - bump) * w[1];
  ch = mix(ch, c1, smoothstep(border, border + 2. * blur, stripe_p));

  border = w[0] + .5 * (1. - bump) * w[1];
  ch = mix(ch, c2, smoothstep(border, border + 2. * blur, stripe_p));

  border = w[0] + w[1];
  ch = mix(ch, c1, smoothstep(border, border + 2. * blur, stripe_p));

  float gradient_t = (stripe_p - w[0] - w[1]) / w[2];
  float gradient = mix(c1, c2, smoothstep(0., 1., gradient_t));
  ch = mix(ch, gradient, smoothstep(border, border + .5 * blur, stripe_p));

  // Tint color is applied with color burn blending
  ch = mix(ch, 1. - min(1., (1. - ch) / max(tint, 0.0001)), u_colorTint.a);
  return ch;
}

float getImgFrame(vec2 uv, float th) {
  float frame = 1.;
  frame *= smoothstep(0., th, uv.y);
  frame *= 1.0 - smoothstep(1. - th, 1., uv.y);
  frame *= smoothstep(0., th, uv.x);
  frame *= 1.0 - smoothstep(1. - th, 1., uv.x);
  return frame;
}

float blurEdge3x3(sampler2D tex, vec2 uv, vec2 dudx, vec2 dudy, float radius, float centerSample) {
  vec2 texel = 1.0 / vec2(textureSize(tex, 0));
  vec2 r = radius * texel;

  float w1 = 1.0, w2 = 2.0, w4 = 4.0;
  float norm = 16.0;
  float sum = w4 * centerSample;

  sum += w2 * textureGrad(tex, uv + vec2(0.0, -r.y), dudx, dudy).r;
  sum += w2 * textureGrad(tex, uv + vec2(0.0, r.y), dudx, dudy).r;
  sum += w2 * textureGrad(tex, uv + vec2(-r.x, 0.0), dudx, dudy).r;
  sum += w2 * textureGrad(tex, uv + vec2(r.x, 0.0), dudx, dudy).r;

  sum += w1 * textureGrad(tex, uv + vec2(-r.x, -r.y), dudx, dudy).r;
  sum += w1 * textureGrad(tex, uv + vec2(r.x, -r.y), dudx, dudy).r;
  sum += w1 * textureGrad(tex, uv + vec2(-r.x, r.y), dudx, dudy).r;
  sum += w1 * textureGrad(tex, uv + vec2(r.x, r.y), dudx, dudy).r;

  return sum / norm;
}

float lst(float edge0, float edge1, float x) {
  return clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
}

void main() {

  const float firstFrameOffset = 2.8;
  float t = .3 * (u_time + firstFrameOffset);

  vec2 uv = v_imageUV;
  vec2 dudx = dFdx(v_imageUV);
  vec2 dudy = dFdy(v_imageUV);
  vec4 img = textureGrad(u_image, uv, dudx, dudy);

  if (u_isImage == false) {
    uv = v_objectUV + .5;
    uv.y = 1. - uv.y;
  }

  float cycleWidth = u_repetition;
  float edge = 0.;
  float contOffset = 1.;

  vec2 rotatedUV = uv - vec2(.5);
  float angle = (-u_angle + 70.) * PI / 180.;
  float cosA = cos(angle);
  float sinA = sin(angle);
  rotatedUV = vec2(
  rotatedUV.x * cosA - rotatedUV.y * sinA,
  rotatedUV.x * sinA + rotatedUV.y * cosA
  ) + vec2(.5);

  // u_contour is applied in 2 separate ranges:
  // - 0 to .4 sets the edge hardness, saturated above .4 (both branches below)
  // - .5 to 1 warps the stripes direction along the edges, inactive below .5 (see u_contour range 2)
  if (u_isImage == true) {
    float edgeRaw = img.r;
    edge = blurEdge3x3(u_image, uv, dudx, dudy, 6., edgeRaw);
    edge = pow(edge, 1.6);
    edge *= mix(0.0, 1.0, smoothstep(0.0, 0.4, u_contour));
  } else {
    if (u_shape < 1.) {
      // full-fill on canvas
      vec2 borderUV = v_responsiveUV + .5;
      float ratio = v_responsiveBoxGivenSize.x / v_responsiveBoxGivenSize.y;
      vec2 mask = min(borderUV, 1. - borderUV);
      vec2 pixel_thickness = min(250. / v_responsiveBoxGivenSize, vec2(.5));
      float maskX = smoothstep(0.0, pixel_thickness.x, mask.x);
      float maskY = smoothstep(0.0, pixel_thickness.y, mask.y);
      maskX = pow(maskX, .25);
      maskY = pow(maskY, .25);
      edge = clamp(1. - maskX * maskY, 0., 1.);

      uv = v_responsiveUV;
      if (ratio > 1.) {
        uv.y /= ratio;
      } else {
        uv.x *= ratio;
      }
      uv += .5;
      uv.y = 1. - uv.y;

      cycleWidth *= 2.;
      contOffset = 1.5;

    } else if (u_shape < 2.) {
      // circle
      vec2 shapeUV = uv - .5;
      shapeUV *= .67;
      edge = pow(clamp(3. * length(shapeUV), 0., 1.), 18.);
    } else if (u_shape < 3.) {
      // daisy
      vec2 shapeUV = uv - .5;
      shapeUV *= 1.68;

      float r = length(shapeUV) * 2.;
      float a = atan(shapeUV.y, shapeUV.x) + .2;
      r *= (1. + .05 * sin(3. * a + 2. * t));
      float f = abs(cos(a * 3.));
      edge = smoothstep(f, f + .7, r);
      edge *= edge;

      uv *= .8;
      cycleWidth *= 1.6;

    } else if (u_shape < 4.) {
      // diamond
      vec2 shapeUV = uv - .5;
      shapeUV = rotate(shapeUV, .25 * PI);
      shapeUV *= 1.42;
      shapeUV += .5;
      vec2 mask = min(shapeUV, 1. - shapeUV);
      vec2 pixel_thickness = vec2(.15);
      float maskX = smoothstep(0.0, pixel_thickness.x, mask.x);
      float maskY = smoothstep(0.0, pixel_thickness.y, mask.y);
      maskX = pow(maskX, .25);
      maskY = pow(maskY, .25);
      edge = clamp(1. - maskX * maskY, 0., 1.);
    } else if (u_shape < 5.) {
      // metaballs
      vec2 shapeUV = uv - .5;
      shapeUV *= 1.3;
      edge = 0.;
      for (int i = 0; i < 5; i++) {
        float fi = float(i);
        float speed = 1.5 + 2./3. * sin(fi * 12.345);
        float angle = -fi * 1.5;
        vec2 dir1 = vec2(cos(angle), sin(angle));
        vec2 dir2 = vec2(cos(angle + 1.57), sin(angle + 1.));
        vec2 traj = .4 * (dir1 * sin(t * speed + fi * 1.23) + dir2 * cos(t * (speed * 0.7) + fi * 2.17));
        float d = length(shapeUV + traj);
        edge += pow(1.0 - clamp(d, 0.0, 1.0), 4.0);
      }
      edge = 1. - smoothstep(.65, .9, edge);
      edge = pow(edge, 4.);
    }

    edge = mix(smoothstep(.9 - 2. * fwidth(edge), .9, edge), edge, smoothstep(0.0, 0.4, u_contour));

  }

  float opacity = 0.;
  if (u_isImage == true) {
    opacity = img.g;
    float frame = getImgFrame(v_imageUV, 0.);
    opacity *= frame;
  } else {
    opacity = 1. - smoothstep(.9 - 2. * fwidth(edge), .9, edge);
    if (u_shape < 2.) {
      edge = 1.2 * edge;
    } else if (u_shape < 5.) {
      edge = 1.8 * pow(edge, 1.5);
    }
  }

  float diagBLtoTR = rotatedUV.x - rotatedUV.y;
  float diagTLtoBR = rotatedUV.x + rotatedUV.y;

  vec3 color = vec3(0.);
  vec3 color1 = vec3(.98, 0.98, 1.);
  vec3 color2 = vec3(.1, .1, .1 + .1 * smoothstep(.7, 1.3, diagTLtoBR));

  vec2 grad_uv = uv - .5;

  float dist = length(grad_uv + vec2(0., .2 * diagBLtoTR));
  grad_uv = rotate(grad_uv, (.25 - .2 * diagBLtoTR) * PI);
  float direction = grad_uv.x;

  float bump = pow(1.8 * dist, 1.2);
  bump = 1. - bump;
  bump *= pow(uv.y, .3);


  float thin_strip_1_ratio = .12 / cycleWidth * (1. - .4 * bump);
  float thin_strip_2_ratio = .07 / cycleWidth * (1. + .4 * bump);
  float wide_strip_ratio = (1. - thin_strip_1_ratio - thin_strip_2_ratio);

  float thin_strip_1_width = cycleWidth * thin_strip_1_ratio;
  float thin_strip_2_width = cycleWidth * thin_strip_2_ratio;

  float noise = snoise(uv - t);

  edge += (1. - edge) * u_distortion * noise;

  direction += diagBLtoTR;
  direction -= 2. * noise * diagBLtoTR * (smoothstep(0., 1., edge) * (1.0 - smoothstep(0., 1., edge)));
  // u_contour range 2
  direction *= mix(1., 1. - edge, smoothstep(.5, 1., u_contour));
  direction -= 1.7 * edge * smoothstep(.5, 1., u_contour);
  direction += .2 * pow(u_contour, 4.) * (1.0 - smoothstep(0., 1., edge));

  bump *= clamp(pow(uv.y, .1), .3, 1.);
  direction *= (.1 + (1.1 - edge) * bump);

  direction *= (.4 + .6 * (1.0 - smoothstep(.5, 1., edge)));
  direction += .18 * (smoothstep(.1, .2, uv.y) * (1.0 - smoothstep(.2, .4, uv.y)));
  direction += .03 * (smoothstep(.1, .2, 1. - uv.y) * (1.0 - smoothstep(.2, .4, 1. - uv.y)));

  direction *= (.5 + .5 * pow(uv.y, 2.));
  direction *= cycleWidth;
  direction -= t;


  float colorDispersion = (1. - bump);
  colorDispersion = clamp(colorDispersion, 0., 1.);
  float dispersionRed = colorDispersion;
  dispersionRed += .03 * bump * noise;
  dispersionRed += 5. * (smoothstep(-.1, .2, uv.y) * (1.0 - smoothstep(.1, .5, uv.y))) * (smoothstep(.4, .6, bump) * (1.0 - smoothstep(.4, 1., bump)));
  dispersionRed -= diagBLtoTR;

  float dispersionBlue = colorDispersion;
  dispersionBlue *= 1.3;
  dispersionBlue += (smoothstep(0., .4, uv.y) * (1.0 - smoothstep(.1, .8, uv.y))) * (smoothstep(.4, .6, bump) * (1.0 - smoothstep(.4, .8, bump)));
  dispersionBlue -= .2 * edge;

  dispersionRed *= (u_shiftRed / 20.);
  dispersionBlue *= (u_shiftBlue / 20.);

  float blur = 0.;
  float rExtraBlur = 0.;
  float gExtraBlur = 0.;
  if (u_isImage == true) {
    float softness = 0.05 * u_softness;
    blur = softness + .5 * smoothstep(1., 10., u_repetition) * smoothstep(.0, 1., edge);
    float smallCanvasT = 1.0 - smoothstep(100., 500., min(u_resolution.x, u_resolution.y));
    blur += smallCanvasT * smoothstep(.0, 1., edge);
    rExtraBlur = softness * (0.05 + .1 * (u_shiftRed / 20.) * bump);
    gExtraBlur = softness * 0.05 / max(0.001, abs(1. - diagBLtoTR));
  } else {
    blur = u_softness / 15.;
  }

  vec3 w = vec3(thin_strip_1_width, thin_strip_2_width, wide_strip_ratio);
  w[1] -= .02 * smoothstep(.0, 1., edge + bump);
  float stripe_r = fract(direction + dispersionRed);
  float r = getColorChanges(color1.r, color2.r, stripe_r, w, blur + fwidth(stripe_r) + rExtraBlur, bump, u_colorTint.r);
  float stripe_g = fract(direction);
  float g = getColorChanges(color1.g, color2.g, stripe_g, w, blur + fwidth(stripe_g) + gExtraBlur, bump, u_colorTint.g);
  float stripe_b = fract(direction - dispersionBlue);
  float b = getColorChanges(color1.b, color2.b, stripe_b, w, blur + fwidth(stripe_b), bump, u_colorTint.b);

  color = vec3(r, g, b);
  color *= opacity;

  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  color = color + bgColor * (1. - opacity);
  opacity = opacity + u_colorBack.a * (1. - opacity);

  ${te}

  fragColor = vec4(color, opacity);
}
`;var h=S(Y(),1),p=S(I(),1),P=()=>typeof window<"u"&&window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,F=()=>typeof window<"u"&&!!window.matchMedia?.("(hover: none), (pointer: coarse)").matches,ie=()=>P()||F(),re=t=>{if(t)try{(t.dispose??t.destroy)?.call(t)}catch{}};function W({label:t="Get Started",onClick:e,viewMode:o="text",width:i,height:s=46,fontSize:n=14,textColor:a="#666666",textGlow:l,coreFrom:m="#202020",coreTo:g="#000000",icon:f,target:d,onFailed:b}){let[y,U]=(0,h.useState)(!1),[B,R]=(0,h.useState)(!1),[H,N]=(0,h.useState)([]),C=(0,h.useRef)(null),v=(0,h.useRef)(null),X=(0,h.useRef)(null),ce=(0,h.useRef)(0),A=(0,h.useRef)(!1),q=(0,h.useRef)(e);q.current=e;let u=(0,h.useMemo)(()=>{let c=o==="icon"?s:i??142;return{width:c,height:s,innerWidth:c-4,innerHeight:s-4,shaderWidth:c,shaderHeight:s}},[o,i,s]);(0,h.useEffect)(()=>{let c="shader-canvas-style-exploded";if(!document.getElementById(c)){let x=document.createElement("style");x.id=c,x.textContent=`
        .shader-container-exploded canvas {
          width: 100% !important;
          height: 100% !important;
          display: block !important;
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          border-radius: 100px !important;
        }
        @keyframes ripple-animation {
          0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 0.6;
          }
          100% {
            transform: translate(-50%, -50%) scale(4);
            opacity: 0;
          }
        }
      `,document.head.appendChild(x)}try{C.current&&(re(v.current),v.current=new E(C.current,k,{u_repetition:4,u_softness:.5,u_shiftRed:F()?0:.3,u_shiftBlue:F()?0:.3,u_distortion:0,u_contour:0,u_angle:45,u_scale:8,u_shape:1,u_offsetX:.1,u_offsetY:-.1},void 0,P()?0:.6))}catch(x){console.error("[Websign Metall-Button] Shader konnte nicht starten:",x),b?.()}return()=>{re(v.current),v.current=null}},[]);let L=()=>{A.current=!0,U(!0),ie()||v.current?.setSpeed?.(1)},D=()=>{A.current=!1,U(!1),R(!1),ie()||v.current?.setSpeed?.(.6)},O=c=>{v.current?.setSpeed&&!P()&&(v.current.setSpeed(2.4),setTimeout(()=>{A.current&&!F()?v.current?.setSpeed?.(1):v.current?.setSpeed?.(.6)},300));let x=d??X.current;if(x&&!P()){let _=x.getBoundingClientRect(),z=c.detail===0?_.width/2:c.clientX-_.left,T=c.detail===0?_.height/2:c.clientY-_.top,V={x:z,y:T,id:ce.current++};N($=>[...$,V]),setTimeout(()=>{N($=>$.filter(de=>de.id!==V.id))},600)}q.current?.()},M=(0,h.useRef)({handleMouseEnter:L,handleMouseLeave:D,handleClick:O});return M.current={handleMouseEnter:L,handleMouseLeave:D,handleClick:O},(0,h.useEffect)(()=>{if(!d)return;let c=()=>M.current.handleMouseEnter(),x=()=>M.current.handleMouseLeave(),_=()=>R(!0),z=()=>R(!1),T=V=>M.current.handleClick(V);return d.addEventListener("mouseenter",c),d.addEventListener("mouseleave",x),d.addEventListener("mousedown",_),d.addEventListener("mouseup",z),d.addEventListener("click",T),()=>{d.removeEventListener("mouseenter",c),d.removeEventListener("mouseleave",x),d.removeEventListener("mousedown",_),d.removeEventListener("mouseup",z),d.removeEventListener("click",T)}},[d]),(0,p.jsx)("div",{className:"relative inline-block",children:(0,p.jsx)("div",{style:{perspective:"1000px",perspectiveOrigin:"50% 50%"},children:(0,p.jsxs)("div",{style:{position:"relative",width:`${u.width}px`,height:`${u.height}px`,transformStyle:"preserve-3d",transition:"all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease",transform:"none"},children:[(0,p.jsxs)("div",{style:{position:"absolute",top:0,left:0,width:`${u.width}px`,height:`${u.height}px`,display:"flex",alignItems:"center",justifyContent:"center",gap:"6px",transformStyle:"preserve-3d",transition:"all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease, gap 0.4s ease",transform:"translateZ(20px)",zIndex:30,pointerEvents:"none"},children:[o==="icon"&&(f??(0,p.jsx)(j,{size:16,style:{color:a,filter:l?`drop-shadow(0 0 3px rgba(${l}, 0.9)) drop-shadow(0 0 9px rgba(${l}, 0.55))`:"drop-shadow(0px 1px 2px rgba(0, 0, 0, 0.5))",transition:"all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)",transform:"scale(1)"}})),o==="text"&&(0,p.jsx)("span",{style:{fontSize:`${n}px`,color:a,fontWeight:400,textShadow:l?`0 0 6px rgba(${l}, 0.8), 0 0 16px rgba(${l}, 0.5), 0 0 30px rgba(${l}, 0.25)`:"0px 1px 2px rgba(0, 0, 0, 0.5)",transition:"all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)",transform:"scale(1)",whiteSpace:"nowrap"},children:t})]}),(0,p.jsx)("div",{style:{position:"absolute",top:0,left:0,width:`${u.width}px`,height:`${u.height}px`,transformStyle:"preserve-3d",transition:"all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease",transform:`translateZ(10px) ${B?"translateY(1px) scale(0.98)":"translateY(0) scale(1)"}`,zIndex:20},children:(0,p.jsx)("div",{style:{width:`${u.innerWidth}px`,height:`${u.innerHeight}px`,margin:"2px",borderRadius:"100px",background:`linear-gradient(180deg, ${m} 0%, ${g} 100%)`,boxShadow:B?"inset 0px 2px 4px rgba(0, 0, 0, 0.4), inset 0px 1px 2px rgba(0, 0, 0, 0.3)":"none",transition:"all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease, box-shadow 0.15s cubic-bezier(0.4, 0, 0.2, 1)"}})}),(0,p.jsx)("div",{style:{position:"absolute",top:0,left:0,width:`${u.width}px`,height:`${u.height}px`,transformStyle:"preserve-3d",transition:"all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease",transform:`translateZ(0px) ${B?"translateY(1px) scale(0.98)":"translateY(0) scale(1)"}`,zIndex:10},children:(0,p.jsx)("div",{style:{height:`${u.height}px`,width:`${u.width}px`,borderRadius:"100px",boxShadow:B?"0px 0px 0px 1px rgba(0, 0, 0, 0.5), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)":y?"0px 0px 0px 1px rgba(0, 0, 0, 0.4), 0px 12px 6px 0px rgba(0, 0, 0, 0.05), 0px 8px 5px 0px rgba(0, 0, 0, 0.1), 0px 4px 4px 0px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.2)":"0px 0px 0px 1px rgba(0, 0, 0, 0.3), 0px 36px 14px 0px rgba(0, 0, 0, 0.02), 0px 20px 12px 0px rgba(0, 0, 0, 0.08), 0px 9px 9px 0px rgba(0, 0, 0, 0.12), 0px 2px 5px 0px rgba(0, 0, 0, 0.15)",transition:"all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease, box-shadow 0.15s cubic-bezier(0.4, 0, 0.2, 1)",background:"rgb(0 0 0 / 0)"},children:(0,p.jsx)("div",{ref:C,className:"shader-container-exploded",style:{borderRadius:"100px",overflow:"hidden",position:"relative",width:`${u.shaderWidth}px`,maxWidth:`${u.shaderWidth}px`,height:`${u.shaderHeight}px`,transition:"width 0.4s ease, height 0.4s ease"}})})}),d?(0,p.jsx)("div",{"aria-hidden":"true",style:{position:"absolute",top:0,left:0,width:`${u.width}px`,height:`${u.height}px`,zIndex:40,pointerEvents:"none",overflow:"hidden",borderRadius:"100px",transform:"translateZ(25px)"},children:H.map(c=>(0,p.jsx)("span",{style:{position:"absolute",left:`${c.x}px`,top:`${c.y}px`,width:"20px",height:"20px",borderRadius:"50%",background:"radial-gradient(circle, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 70%)",pointerEvents:"none",animation:"ripple-animation 0.6s ease-out"}},c.id))}):(0,p.jsx)("button",{ref:X,onClick:O,onMouseEnter:L,onMouseLeave:D,onMouseDown:()=>R(!0),onMouseUp:()=>R(!1),style:{position:"absolute",top:0,left:0,width:`${u.width}px`,height:`${u.height}px`,background:"transparent",border:"none",cursor:"pointer",outline:"none",zIndex:40,transformStyle:"preserve-3d",transform:"translateZ(25px)",transition:"all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease",overflow:"hidden",borderRadius:"100px"},"aria-label":t,children:H.map(c=>(0,p.jsx)("span",{style:{position:"absolute",left:`${c.x}px`,top:`${c.y}px`,width:"20px",height:"20px",borderRadius:"50%",background:"radial-gradient(circle, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 70%)",pointerEvents:"none",animation:"ripple-animation 0.6s ease-out"}},c.id))})]})})})}var w=S(I(),1),ne={nav:{height:34,fontSize:13,padX:36},xl:{height:60,fontSize:17,padX:64}};function ge(t,e,o){let i=document.createElement("canvas").getContext("2d");return i?(i.font=`${e}px ${o}`,Math.ceil(i.measureText(t).width)):t.length*e*.6}var ae={coreFrom:"#0f1626",coreTo:"#03060d",textGlow:"140, 180, 255"};function xe(t){for(let e=t.parentElement;e;e=e.parentElement){let o=getComputedStyle(e).backgroundColor.match(/[\d.]+/g);if(o&&(o.length<4||Number(o[3])>.5)){let[i,s,n]=o.map(Number);return(.2126*i+.7152*s+.0722*n)/255<.55}}return!1}function le(t){return xe(t)?getComputedStyle(document.documentElement).getPropertyValue("--brand-ice").trim()||"#dbe6f7":"#ffffff"}function ve({link:t,size:e}){let[o,i]=(0,se.useState)(!1),s=ne[e],n=t.textContent?.trim()||"Projekt konfigurieren",a=ge(n,s.fontSize,getComputedStyle(t).fontFamily)+s.padX;return o?(t.hidden=!1,t.style.removeProperty("display"),null):(0,w.jsx)(W,{label:n,width:a,height:s.height,fontSize:s.fontSize,textColor:le(t),...ae,onClick:()=>t.click(),onFailed:()=>i(!0)})}function Oe(){document.querySelectorAll("a[data-metal-button]").forEach(t=>{if(t.dataset.metalMounted)return;t.dataset.metalMounted="";let e=t.dataset.metalButton in ne?t.dataset.metalButton:"nav",o=document.createElement("span");o.className="metal-host",t.after(o),t.style.display="none",(0,G.createRoot)(o).render((0,w.jsx)(ve,{link:t,size:e}))})}var be=".nav__menu-btn, .icon-btn, .scene__tab, .fcard__plus, .viewer__btn, .gallery__arrow, .plan__tool";function _e({btn:t,w:e,h:o,label:i,useHref:s,iconPx:n,fontSize:a}){let l=le(t);return(0,w.jsx)(W,{label:i,viewMode:s?"icon":"text",icon:s?(0,w.jsx)("svg",{width:n,height:n,"aria-hidden":"true",style:{color:l,stroke:"currentColor",fill:"none",strokeWidth:1.8,strokeLinecap:"round",strokeLinejoin:"round",filter:"drop-shadow(0 0 3px rgba(140,180,255,0.9)) drop-shadow(0 0 9px rgba(140,180,255,0.55))"},children:(0,w.jsx)("use",{href:s})}):void 0,width:e,height:o,fontSize:a,textColor:l,...ae,target:t})}function Se(t){if(t.dataset.metalDeco)return;t.dataset.metalDeco="";let e=document.createElement("span");e.className="metal-deco",e.setAttribute("aria-hidden","true");let o=null,i=()=>{if(o)return;let n=t.getBoundingClientRect();if(n.width<20||n.height<20)return;let a=getComputedStyle(t),l=t.querySelector("svg use"),m=t.querySelector("svg"),g=l?.getAttribute("href")??"",f=m&&Math.round(m.getBoundingClientRect().width)||16,d=t.getAttribute("aria-label")||t.textContent?.trim()||"",b=Math.round(n.width),y=Math.round(n.height),U=Math.abs(b-y)<=2?Math.max(b,y):b;t.classList.add("has-metal"),t.append(e),o=(0,G.createRoot)(e),o.render((0,w.jsx)(_e,{btn:t,w:U,h:y,label:d,useHref:g,iconPx:Math.min(f,Math.round(y*.45)+4),fontSize:parseFloat(a.fontSize)||14}))},s=()=>{o&&(o.unmount(),o=null,e.remove(),t.classList.remove("has-metal"))};if(!("IntersectionObserver"in window)){i();return}new IntersectionObserver(n=>{for(let a of n)(a.isIntersecting?i:s)()},{rootMargin:"100px"}).observe(t)}function $e(){document.querySelectorAll(be).forEach(Se)}export{Oe as mountMetalButtons,$e as mountMetalControls};
