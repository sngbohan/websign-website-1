import{a as P,b as u,c as F,d as Be,e as X}from"./chunks/chunk-ZIDGRTLB.js";var ae=P(Be(),1),Se=P(F(),1);var te=`#version 300 es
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
}`;var oe=1920*1080*4,y=class{constructor(e,t,o,r,d=0,l=0,s=2,n=oe,L=[]){u(this,"parentElement");u(this,"canvasElement");u(this,"gl");u(this,"program",null);u(this,"uniformLocations",{});u(this,"fragmentShader");u(this,"rafId",null);u(this,"lastRenderTime",0);u(this,"currentFrame",0);u(this,"speed",0);u(this,"currentSpeed",0);u(this,"providedUniforms");u(this,"mipmaps",[]);u(this,"hasBeenDisposed",!1);u(this,"resolutionChanged",!0);u(this,"textures",new Map);u(this,"minPixelRatio");u(this,"maxPixelCount");u(this,"isSafari",De());u(this,"uniformCache",{});u(this,"textureUnitMap",new Map);u(this,"ownerDocument");u(this,"initProgram",()=>{let e=ve(this.gl,te,this.fragmentShader);e&&(this.program=e,this.gl.useProgram(e))});u(this,"setupPositionAttribute",()=>{let e=this.gl.getAttribLocation(this.program,"a_position"),t=this.gl.createBuffer();this.gl.bindBuffer(this.gl.ARRAY_BUFFER,t);let o=[-1,-1,1,-1,-1,1,-1,1,1,-1,1,1];this.gl.bufferData(this.gl.ARRAY_BUFFER,new Float32Array(o),this.gl.STATIC_DRAW),this.gl.enableVertexAttribArray(e),this.gl.vertexAttribPointer(e,2,this.gl.FLOAT,!1,0,0)});u(this,"setupUniforms",()=>{let e={u_time:this.gl.getUniformLocation(this.program,"u_time"),u_pixelRatio:this.gl.getUniformLocation(this.program,"u_pixelRatio"),u_resolution:this.gl.getUniformLocation(this.program,"u_resolution")};Object.entries(this.providedUniforms).forEach(([t,o])=>{if(e[t]=this.gl.getUniformLocation(this.program,t),o instanceof HTMLImageElement){let r=`${t}AspectRatio`;e[r]=this.gl.getUniformLocation(this.program,r)}}),this.uniformLocations=e});u(this,"renderScale",1);u(this,"parentWidth",0);u(this,"parentHeight",0);u(this,"parentDevicePixelWidth",0);u(this,"parentDevicePixelHeight",0);u(this,"devicePixelsSupported",!1);u(this,"intersectionObserver",null);u(this,"isInViewport",!0);u(this,"resizeObserver",null);u(this,"setupResizeObserver",()=>{this.resizeObserver=new ResizeObserver(([e])=>{if(e?.borderBoxSize[0]){let t=e.devicePixelContentBoxSize?.[0];t!==void 0&&(this.devicePixelsSupported=!0,this.parentDevicePixelWidth=t.inlineSize,this.parentDevicePixelHeight=t.blockSize),this.parentWidth=e.borderBoxSize[0].inlineSize,this.parentHeight=e.borderBoxSize[0].blockSize}this.handleResize()}),this.resizeObserver.observe(this.canvasElement)});u(this,"setupIntersectionObserver",()=>{let e=this.ownerDocument.defaultView;e?.IntersectionObserver&&(this.intersectionObserver=new e.IntersectionObserver(([t])=>{this.isInViewport=t?.isIntersecting??!0,this.updateCurrentSpeed()}),this.intersectionObserver.observe(this.parentElement))});u(this,"handleVisualViewportChange",()=>{this.resizeObserver?.disconnect(),this.setupResizeObserver()});u(this,"handleResize",()=>{let e=0,t=0,o=Math.max(1,window.devicePixelRatio),r=visualViewport?.scale??1;if(this.devicePixelsSupported){let p=Math.max(1,this.minPixelRatio/o);e=this.parentDevicePixelWidth*p*r,t=this.parentDevicePixelHeight*p*r}else{let p=Math.max(o,this.minPixelRatio)*r;if(this.isSafari){let i=Re(this.ownerDocument);p*=Math.max(1,i)}e=Math.round(this.parentWidth)*p,t=Math.round(this.parentHeight)*p}let d=Math.sqrt(this.maxPixelCount)/Math.sqrt(e*t),l=Math.min(1,d),s=Math.round(e*l),n=Math.round(t*l),L=s/Math.round(this.parentWidth);(this.canvasElement.width!==s||this.canvasElement.height!==n||this.renderScale!==L)&&(this.renderScale=L,this.canvasElement.width=s,this.canvasElement.height=n,this.resolutionChanged=!0,this.gl.viewport(0,0,this.gl.canvas.width,this.gl.canvas.height),this.render(performance.now()))});u(this,"render",e=>{if(this.hasBeenDisposed)return;if(this.program===null){console.warn("Tried to render before program or gl was initialized");return}let t=e-this.lastRenderTime;this.lastRenderTime=e,this.currentSpeed!==0&&(this.currentFrame+=t*this.currentSpeed),this.gl.clear(this.gl.COLOR_BUFFER_BIT),this.gl.uniform1f(this.uniformLocations.u_time,this.currentFrame*.001),this.resolutionChanged&&(this.gl.uniform2f(this.uniformLocations.u_resolution,this.gl.canvas.width,this.gl.canvas.height),this.gl.uniform1f(this.uniformLocations.u_pixelRatio,this.renderScale),this.resolutionChanged=!1),this.gl.drawArrays(this.gl.TRIANGLES,0,6),this.currentSpeed!==0?this.requestRender():this.rafId=null});u(this,"requestRender",()=>{this.rafId!==null&&cancelAnimationFrame(this.rafId),this.rafId=requestAnimationFrame(this.render)});u(this,"setTextureUniform",(e,t)=>{if(!t.complete||t.naturalWidth===0)throw new Error(`Paper Shaders: image for uniform ${e} must be fully loaded`);let{texture:o,textureUnit:r}=this.createTexture(e);this.gl.texImage2D(this.gl.TEXTURE_2D,0,this.gl.RGBA,this.gl.RGBA,this.gl.UNSIGNED_BYTE,t),this.mipmaps.includes(e)&&(this.gl.generateMipmap(this.gl.TEXTURE_2D),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_MIN_FILTER,this.gl.LINEAR_MIPMAP_LINEAR));let d=this.gl.getError();if(d!==this.gl.NO_ERROR||o===null){console.error("Paper Shaders: WebGL error when uploading texture:",d);return}this.textures.set(e,o);let l=this.uniformLocations[e];if(l){this.gl.uniform1i(l,r);let s=`${e}AspectRatio`,n=this.uniformLocations[s];if(n){let L=t.naturalWidth/t.naturalHeight;this.gl.uniform1f(n,L)}}});u(this,"createTexture",e=>{let t=this.textures.get(e);t&&this.gl.deleteTexture(t),this.textureUnitMap.has(e)||this.textureUnitMap.set(e,this.textureUnitMap.size);let o=this.textureUnitMap.get(e);this.gl.activeTexture(this.gl.TEXTURE0+o);let r=this.gl.createTexture();return this.gl.bindTexture(this.gl.TEXTURE_2D,r),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_WRAP_S,this.gl.CLAMP_TO_EDGE),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_WRAP_T,this.gl.CLAMP_TO_EDGE),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_MIN_FILTER,this.gl.LINEAR),this.gl.texParameteri(this.gl.TEXTURE_2D,this.gl.TEXTURE_MAG_FILTER,this.gl.LINEAR),{texture:r,textureUnit:o}});u(this,"areUniformValuesEqual",(e,t)=>e===t?!0:Array.isArray(e)&&Array.isArray(t)&&e.length===t.length?e.every((o,r)=>this.areUniformValuesEqual(o,t[r])):!1);u(this,"setUniformValues",e=>{Object.entries(e).forEach(([t,o])=>{let r=o;if(o instanceof HTMLImageElement&&(r=`${o.src.slice(0,200)}|${o.naturalWidth}x${o.naturalHeight}`),this.areUniformValuesEqual(this.uniformCache[t],r))return;this.uniformCache[t]=r;let d=this.uniformLocations[t];if(!d){console.warn(`Uniform location for ${t} not found`);return}if(o instanceof HTMLImageElement)this.setTextureUniform(t,o);else if(Array.isArray(o)){let l=null,s=null;if(o[0]!==void 0&&Array.isArray(o[0])){let n=o[0].length;if(o.every(L=>L.length===n))l=o.flat(),s=n;else{console.warn(`All child arrays must be the same length for ${t}`);return}}else l=o,s=l.length;switch(s){case 2:this.gl.uniform2fv(d,l);break;case 3:this.gl.uniform3fv(d,l);break;case 4:this.gl.uniform4fv(d,l);break;case 9:this.gl.uniformMatrix3fv(d,!1,l);break;case 16:this.gl.uniformMatrix4fv(d,!1,l);break;default:console.warn(`Unsupported uniform array length: ${s}`)}}else typeof o=="number"?this.gl.uniform1f(d,o):typeof o=="boolean"?this.gl.uniform1i(d,o?1:0):console.warn(`Unsupported uniform type for ${t}: ${typeof o}`)})});u(this,"getCurrentFrame",()=>this.currentFrame);u(this,"setFrame",e=>{this.currentFrame=e,this.lastRenderTime=performance.now(),this.renderUnlessAnimating()});u(this,"setSpeed",(e=1)=>{this.speed=e,this.updateCurrentSpeed()});u(this,"updateCurrentSpeed",()=>{this.setCurrentSpeed(this.ownerDocument.hidden||!this.isInViewport?0:this.speed)});u(this,"setCurrentSpeed",e=>{this.currentSpeed=e,this.rafId===null&&e!==0&&(this.lastRenderTime=performance.now(),this.rafId=requestAnimationFrame(this.render)),this.rafId!==null&&e===0&&(cancelAnimationFrame(this.rafId),this.rafId=null)});u(this,"setMaxPixelCount",(e=oe)=>{this.maxPixelCount=e,this.handleResize()});u(this,"setMinPixelRatio",(e=2)=>{this.minPixelRatio=e,this.handleResize()});u(this,"setUniforms",e=>{this.setUniformValues(e),this.providedUniforms={...this.providedUniforms,...e},this.renderUnlessAnimating()});u(this,"renderUnlessAnimating",()=>{this.rafId===null&&this.render(performance.now())});u(this,"handleDocumentVisibilityChange",()=>{this.updateCurrentSpeed()});u(this,"dispose",()=>{this.hasBeenDisposed=!0,this.rafId!==null&&(cancelAnimationFrame(this.rafId),this.rafId=null),this.gl&&this.program&&(this.textures.forEach(e=>{this.gl.deleteTexture(e)}),this.textures.clear(),this.gl.deleteProgram(this.program),this.program=null,this.gl.bindBuffer(this.gl.ARRAY_BUFFER,null),this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER,null),this.gl.bindRenderbuffer(this.gl.RENDERBUFFER,null),this.gl.bindFramebuffer(this.gl.FRAMEBUFFER,null),this.gl.getError()),this.gl.getExtension("WEBGL_lose_context")?.loseContext(),this.resizeObserver&&(this.resizeObserver.disconnect(),this.resizeObserver=null),this.intersectionObserver&&(this.intersectionObserver.disconnect(),this.intersectionObserver=null),visualViewport?.removeEventListener("resize",this.handleVisualViewportChange),this.ownerDocument.removeEventListener("visibilitychange",this.handleDocumentVisibilityChange),this.uniformLocations={},this.canvasElement.remove(),delete this.parentElement.paperShaderMount});if(e?.nodeType===1)this.parentElement=e;else throw new Error("Paper Shaders: parent element must be an HTMLElement");if(this.ownerDocument=e.ownerDocument,!this.ownerDocument.querySelector("style[data-paper-shader]")){let f=this.ownerDocument.createElement("style");f.innerHTML=Me,f.setAttribute("data-paper-shader",""),this.ownerDocument.head.prepend(f)}let p=this.ownerDocument.createElement("canvas");this.canvasElement=p,this.parentElement.prepend(p),this.fragmentShader=t,this.providedUniforms=o,this.mipmaps=L,this.currentFrame=l,this.minPixelRatio=s,this.maxPixelCount=n;let i=p.getContext("webgl2",{antialias:!1,depth:!1,stencil:!1,...r});if(!i)throw new Error("Paper Shaders: WebGL is not supported in this browser");this.gl=i,this.gl.pixelStorei(this.gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),this.initProgram(),this.setupPositionAttribute(),this.setupUniforms(),this.setUniformValues(this.providedUniforms),this.setupResizeObserver(),visualViewport?.addEventListener("resize",this.handleVisualViewportChange),this.setupIntersectionObserver(),this.setSpeed(d),this.parentElement.setAttribute("data-paper-shader",""),this.parentElement.paperShaderMount=this,this.ownerDocument.addEventListener("visibilitychange",this.handleDocumentVisibilityChange)}};function ue(a,e,t){let o=a.createShader(e);return o?(a.shaderSource(o,t),a.compileShader(o),a.getShaderParameter(o,a.COMPILE_STATUS)?o:(console.error("An error occurred compiling the shaders: "+a.getShaderInfoLog(o)),a.deleteShader(o),null)):null}function ve(a,e,t){let o=a.getShaderPrecisionFormat(a.FRAGMENT_SHADER,a.MEDIUM_FLOAT),r=o?o.precision:null;r&&r<23&&(e=e.replace(/precision\s+(lowp|mediump)\s+float;/g,"precision highp float;"),t=t.replace(/precision\s+(lowp|mediump)\s+float/g,"precision highp float").replace(/\b(uniform|varying|attribute)\s+(lowp|mediump)\s+(\w+)/g,"$1 highp $3"));let d=ue(a,a.VERTEX_SHADER,e),l=ue(a,a.FRAGMENT_SHADER,t);if(!d||!l)return null;let s=a.createProgram();return s?(a.attachShader(s,d),a.attachShader(s,l),a.linkProgram(s),a.getProgramParameter(s,a.LINK_STATUS)?(a.detachShader(s,d),a.detachShader(s,l),a.deleteShader(d),a.deleteShader(l),s):(console.error("Unable to initialize the shader program: "+a.getProgramInfoLog(s)),a.deleteProgram(s),a.deleteShader(d),a.deleteShader(l),null)):null}var Me=`@layer paper-shaders {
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
}`;function De(){let a=navigator.userAgent.toLowerCase();return a.includes("safari")&&!a.includes("chrome")&&!a.includes("android")}function Re(a){let e=visualViewport?.scale??1,t=visualViewport?.width??window.innerWidth,o=window.innerWidth-a.documentElement.clientWidth,r=e*t+o,d=outerWidth/r,l=Math.round(100*d);return l%5===0?l/100:l===33?1/3:l===67?2/3:l===133?4/3:d}var re=`
#define TWO_PI 6.28318530718
#define PI 3.14159265358979323846
`,de=`
vec2 rotate(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}
`;var le=`
  color += 1. / 256. * (fract(sin(dot(.014 * gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453123) - .5);
`,se=`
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
`;var Y=`#version 300 es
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

${re}
${de}
${se}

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

  ${le}

  fragColor = vec4(color, opacity);
}
`;var N=P(F(),1);var fe=a=>(a.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g)??[]).join("-").toLowerCase();function ie(a,e,t=[]){if(e==null)throw new Error("[lucide]: iconNode is required when icon name is used");return{name:fe(a),size:24,node:e,...t.length>0?{aliases:t}:{}}}var ne=a=>{let e="",t=!1;for(let o of a){if(o==="-"||o==="_"||o<=" "){t=e.length>0;continue}e.length===0?e+=o.toLowerCase():e+=t?o.toUpperCase():o,t=!1}return e};var ce=a=>{let e=ne(a);return e.charAt(0).toUpperCase()+e.slice(1)};var q=P(F(),1);var T=(...a)=>{let e=new Set;for(let t of a)if(typeof t=="string")for(let o of t.split(/\s+/))o&&e.add(o);return[...e].join(" ")};var v={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};function j(a){return a!=null}function pe(a,e={}){let t=e.attributeNames??{},o=f=>t[f]??f,r=a.size??a.width??v.width,d=a.size??a.height??v.height,l=a.aliases?.filter(f=>typeof f=="string"&&f.trim()!=="").map(f=>`lucide-${f}`)??[],s=[...a.name?[`lucide-${a.name}`]:[],...l],n=e.className?.split(" ").filter(Boolean)??[],L=e.includeDefaultClasses===!1?T(...n):T("lucide",...s,...n),p=e.strokeWidth??v["stroke-width"];if(e.absoluteStrokeWidth){let f=Number(p)*Number(a.size??a.width??v.width)/Number(e.size??e.width??v.width);Number.isFinite(f)&&(p=f)}return["svg",{...Object.entries(v).reduce((f,[h,C])=>(f[o(h)]=C,f),{}),..."color"in e&&e.color&&{[o("stroke")]:e.color},..."size"in e&&j(e.size)&&{[o("width")]:e.size,[o("height")]:e.size},..."width"in e&&j(e.width)&&{[o("width")]:e.width},..."height"in e&&j(e.height)&&{[o("height")]:e.height},[o("stroke-width")]:p,...L&&{[o("class")]:L},[o("viewBox")]:`0 0 ${r} ${d}`,...e.hasA11yProp===!1?{[o("aria-hidden")]:"true"}:{},..."attributes"in e&&e.attributes},a.node.map(f=>{let[h,C,k]=f,w=e.nonScalingStroke?{[o("vector-effect")]:"non-scaling-stroke",...C}:C;return k?[h,w,k]:[h,w]})]}function me(a,e={}){return pe(a,{...e,attributeNames:{...e.attributeNames,class:"className","stroke-width":"strokeWidth","stroke-linecap":"strokeLinecap","stroke-linejoin":"strokeLinejoin","vector-effect":"vectorEffect"}})}var Le=a=>{if(a==null||typeof a!="object")return!1;for(let e in a)if(Object.prototype.hasOwnProperty.call(a,e)&&(e.startsWith("aria-")||e==="role"||e==="title")&&a[e]!=null)return!0;return!1};var D=P(F(),1),be=(0,D.createContext)({});var xe=()=>(0,D.useContext)(be);var Ie=(0,q.forwardRef)(({color:a,size:e,width:t,height:o,strokeWidth:r,absoluteStrokeWidth:d,nonScalingStroke:l,className:s="",children:n,iconNode:L=[],icon:p={node:L,aliases:[],size:24},...i},f)=>{let{size:h=24,strokeWidth:C=2,absoluteStrokeWidth:k=!1,nonScalingStroke:w=!1,color:H="currentColor",className:O=""}=xe()??{},R=Le(i),[g,E,K=[]]=me(p,{color:a??H,width:t??e??h,height:o??e??h,strokeWidth:r??C,absoluteStrokeWidth:d??k,nonScalingStroke:l??w,className:T(O,s),hasA11yProp:R,attributes:i});return(0,q.createElement)(g,{ref:f,...E},[...K.map(([b,V])=>(0,q.createElement)(b,V)),...Array.isArray(n)?n:[n]])});function he(a,e=[],t=[]){let o=typeof a=="string"?ie(a,e,t):a,r=(0,N.forwardRef)(({className:d,...l},s)=>(0,N.createElement)(Ie,{ref:s,icon:o,className:d,...l}));return o.name&&(r.displayName=ce(o.name)),r}var ge={name:"sparkles",size:24,node:[["path",{d:"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",key:"1s2grr"}],["path",{d:"M20 2v4",key:"1rf3ol"}],["path",{d:"M22 4h-4",key:"gwowj6"}],["circle",{cx:"4",cy:"20",r:"2",key:"6kqj1y"}]],aliases:["stars"]};ge.node;var A=he(ge);var I=P(F(),1),x=P(X(),1),U=()=>typeof window<"u"&&window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,Ce=a=>{if(a)try{(a.dispose??a.destroy)?.call(a)}catch{}};function ee({label:a="Get Started",onClick:e,viewMode:t="text",width:o,height:r=46,fontSize:d=14,textColor:l="#666666",textGlow:s,coreFrom:n="#202020",coreTo:L="#000000",icon:p,target:i,onFailed:f}){let[h,C]=(0,I.useState)(!1),[k,w]=(0,I.useState)(!1),[H,O]=(0,I.useState)([]),R=(0,I.useRef)(null),g=(0,I.useRef)(null),E=(0,I.useRef)(null),K=(0,I.useRef)(0),b=(0,I.useRef)(!1),V=(0,I.useRef)(e);V.current=e;let m=(0,I.useMemo)(()=>{let c=t==="icon"?r:o??142;return{width:c,height:r,innerWidth:c-4,innerHeight:r-4,shaderWidth:c,shaderHeight:r}},[t,o,r]);(0,I.useEffect)(()=>{let c="shader-canvas-style-exploded";if(!document.getElementById(c)){let S=document.createElement("style");S.id=c,S.textContent=`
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
      `,document.head.appendChild(S)}try{R.current&&(Ce(g.current),g.current=new y(R.current,Y,{u_repetition:4,u_softness:.5,u_shiftRed:.3,u_shiftBlue:.3,u_distortion:0,u_contour:0,u_angle:45,u_scale:8,u_shape:1,u_offsetX:.1,u_offsetY:-.1},void 0,U()?0:.6))}catch(S){console.error("[Websign Metall-Button] Shader konnte nicht starten:",S),f?.()}return()=>{Ce(g.current),g.current=null}},[]);let Z=()=>{b.current=!0,C(!0),U()||g.current?.setSpeed?.(1)},$=()=>{b.current=!1,C(!1),w(!1),U()||g.current?.setSpeed?.(.6)},J=c=>{g.current?.setSpeed&&!U()&&(g.current.setSpeed(2.4),setTimeout(()=>{b.current?g.current?.setSpeed?.(1):g.current?.setSpeed?.(.6)},300));let S=i??E.current;if(S&&!U()){let B=S.getBoundingClientRect(),G=c.detail===0?B.width/2:c.clientX-B.left,_=c.detail===0?B.height/2:c.clientY-B.top,W={x:G,y:_,id:K.current++};O(Q=>[...Q,W]),setTimeout(()=>{O(Q=>Q.filter(Ae=>Ae.id!==W.id))},600)}V.current?.()},z=(0,I.useRef)({handleMouseEnter:Z,handleMouseLeave:$,handleClick:J});return z.current={handleMouseEnter:Z,handleMouseLeave:$,handleClick:J},(0,I.useEffect)(()=>{if(!i)return;let c=()=>z.current.handleMouseEnter(),S=()=>z.current.handleMouseLeave(),B=()=>w(!0),G=()=>w(!1),_=W=>z.current.handleClick(W);return i.addEventListener("mouseenter",c),i.addEventListener("mouseleave",S),i.addEventListener("mousedown",B),i.addEventListener("mouseup",G),i.addEventListener("click",_),()=>{i.removeEventListener("mouseenter",c),i.removeEventListener("mouseleave",S),i.removeEventListener("mousedown",B),i.removeEventListener("mouseup",G),i.removeEventListener("click",_)}},[i]),(0,x.jsx)("div",{className:"relative inline-block",children:(0,x.jsx)("div",{style:{perspective:"1000px",perspectiveOrigin:"50% 50%"},children:(0,x.jsxs)("div",{style:{position:"relative",width:`${m.width}px`,height:`${m.height}px`,transformStyle:"preserve-3d",transition:"all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease",transform:"none"},children:[(0,x.jsxs)("div",{style:{position:"absolute",top:0,left:0,width:`${m.width}px`,height:`${m.height}px`,display:"flex",alignItems:"center",justifyContent:"center",gap:"6px",transformStyle:"preserve-3d",transition:"all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease, gap 0.4s ease",transform:"translateZ(20px)",zIndex:30,pointerEvents:"none"},children:[t==="icon"&&(p??(0,x.jsx)(A,{size:16,style:{color:l,filter:s?`drop-shadow(0 0 3px rgba(${s}, 0.9)) drop-shadow(0 0 9px rgba(${s}, 0.55))`:"drop-shadow(0px 1px 2px rgba(0, 0, 0, 0.5))",transition:"all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)",transform:"scale(1)"}})),t==="text"&&(0,x.jsx)("span",{style:{fontSize:`${d}px`,color:l,fontWeight:400,textShadow:s?`0 0 6px rgba(${s}, 0.8), 0 0 16px rgba(${s}, 0.5), 0 0 30px rgba(${s}, 0.25)`:"0px 1px 2px rgba(0, 0, 0, 0.5)",transition:"all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)",transform:"scale(1)",whiteSpace:"nowrap"},children:a})]}),(0,x.jsx)("div",{style:{position:"absolute",top:0,left:0,width:`${m.width}px`,height:`${m.height}px`,transformStyle:"preserve-3d",transition:"all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease",transform:`translateZ(10px) ${k?"translateY(1px) scale(0.98)":"translateY(0) scale(1)"}`,zIndex:20},children:(0,x.jsx)("div",{style:{width:`${m.innerWidth}px`,height:`${m.innerHeight}px`,margin:"2px",borderRadius:"100px",background:`linear-gradient(180deg, ${n} 0%, ${L} 100%)`,boxShadow:k?"inset 0px 2px 4px rgba(0, 0, 0, 0.4), inset 0px 1px 2px rgba(0, 0, 0, 0.3)":"none",transition:"all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease, box-shadow 0.15s cubic-bezier(0.4, 0, 0.2, 1)"}})}),(0,x.jsx)("div",{style:{position:"absolute",top:0,left:0,width:`${m.width}px`,height:`${m.height}px`,transformStyle:"preserve-3d",transition:"all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease",transform:`translateZ(0px) ${k?"translateY(1px) scale(0.98)":"translateY(0) scale(1)"}`,zIndex:10},children:(0,x.jsx)("div",{style:{height:`${m.height}px`,width:`${m.width}px`,borderRadius:"100px",boxShadow:k?"0px 0px 0px 1px rgba(0, 0, 0, 0.5), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)":h?"0px 0px 0px 1px rgba(0, 0, 0, 0.4), 0px 12px 6px 0px rgba(0, 0, 0, 0.05), 0px 8px 5px 0px rgba(0, 0, 0, 0.1), 0px 4px 4px 0px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.2)":"0px 0px 0px 1px rgba(0, 0, 0, 0.3), 0px 36px 14px 0px rgba(0, 0, 0, 0.02), 0px 20px 12px 0px rgba(0, 0, 0, 0.08), 0px 9px 9px 0px rgba(0, 0, 0, 0.12), 0px 2px 5px 0px rgba(0, 0, 0, 0.15)",transition:"all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease, box-shadow 0.15s cubic-bezier(0.4, 0, 0.2, 1)",background:"rgb(0 0 0 / 0)"},children:(0,x.jsx)("div",{ref:R,className:"shader-container-exploded",style:{borderRadius:"100px",overflow:"hidden",position:"relative",width:`${m.shaderWidth}px`,maxWidth:`${m.shaderWidth}px`,height:`${m.shaderHeight}px`,transition:"width 0.4s ease, height 0.4s ease"}})})}),i?(0,x.jsx)("div",{"aria-hidden":"true",style:{position:"absolute",top:0,left:0,width:`${m.width}px`,height:`${m.height}px`,zIndex:40,pointerEvents:"none",overflow:"hidden",borderRadius:"100px",transform:"translateZ(25px)"},children:H.map(c=>(0,x.jsx)("span",{style:{position:"absolute",left:`${c.x}px`,top:`${c.y}px`,width:"20px",height:"20px",borderRadius:"50%",background:"radial-gradient(circle, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 70%)",pointerEvents:"none",animation:"ripple-animation 0.6s ease-out"}},c.id))}):(0,x.jsx)("button",{ref:E,onClick:J,onMouseEnter:Z,onMouseLeave:$,onMouseDown:()=>w(!0),onMouseUp:()=>w(!1),style:{position:"absolute",top:0,left:0,width:`${m.width}px`,height:`${m.height}px`,background:"transparent",border:"none",cursor:"pointer",outline:"none",zIndex:40,transformStyle:"preserve-3d",transform:"translateZ(25px)",transition:"all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease",overflow:"hidden",borderRadius:"100px"},"aria-label":a,children:H.map(c=>(0,x.jsx)("span",{style:{position:"absolute",left:`${c.x}px`,top:`${c.y}px`,width:"20px",height:"20px",borderRadius:"50%",background:"radial-gradient(circle, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 70%)",pointerEvents:"none",animation:"ripple-animation 0.6s ease-out"}},c.id))})]})})})}var M=P(X(),1),we={nav:{height:34,fontSize:13,padX:36},xl:{height:60,fontSize:17,padX:64}};function Fe(a,e,t){let o=document.createElement("canvas").getContext("2d");return o?(o.font=`${e}px ${t}`,Math.ceil(o.measureText(a).width)):a.length*e*.6}var Pe={coreFrom:"#0f1626",coreTo:"#03060d",textGlow:"140, 180, 255"};function ye(a){for(let e=a.parentElement;e;e=e.parentElement){let t=getComputedStyle(e).backgroundColor.match(/[\d.]+/g);if(t&&(t.length<4||Number(t[3])>.5)){let[o,r,d]=t.map(Number);return(.2126*o+.7152*r+.0722*d)/255<.55}}return!1}function ke(a){return ye(a)?getComputedStyle(document.documentElement).getPropertyValue("--brand-ice").trim()||"#dbe6f7":"#ffffff"}function Te({link:a,size:e}){let[t,o]=(0,Se.useState)(!1),r=we[e],d=a.textContent?.trim()||"Projekt konfigurieren",l=Fe(d,r.fontSize,getComputedStyle(a).fontFamily)+r.padX;return t?(a.hidden=!1,a.style.removeProperty("display"),null):(0,M.jsx)(ee,{label:d,width:l,height:r.height,fontSize:r.fontSize,textColor:ke(a),...Pe,onClick:()=>a.click(),onFailed:()=>o(!0)})}function Da(){document.querySelectorAll("a[data-metal-button]").forEach(a=>{if(a.dataset.metalMounted)return;a.dataset.metalMounted="";let e=a.dataset.metalButton in we?a.dataset.metalButton:"nav",t=document.createElement("span");t.className="metal-host",a.after(t),a.style.display="none",(0,ae.createRoot)(t).render((0,M.jsx)(Te,{link:a,size:e}))})}var qe=".nav__menu-btn, .icon-btn, .scene__tab, .fcard__plus, .viewer__btn, .gallery__arrow, .plan__tool";function Ue({btn:a,w:e,h:t,label:o,useHref:r,iconPx:d,fontSize:l}){let s=ke(a);return(0,M.jsx)(ee,{label:o,viewMode:r?"icon":"text",icon:r?(0,M.jsx)("svg",{width:d,height:d,"aria-hidden":"true",style:{color:s,stroke:"currentColor",fill:"none",strokeWidth:1.8,strokeLinecap:"round",strokeLinejoin:"round",filter:"drop-shadow(0 0 3px rgba(140,180,255,0.9)) drop-shadow(0 0 9px rgba(140,180,255,0.55))"},children:(0,M.jsx)("use",{href:r})}):void 0,width:e,height:t,fontSize:l,textColor:s,...Pe,target:a})}function He(a){if(a.dataset.metalDeco)return;a.dataset.metalDeco="";let e=document.createElement("span");e.className="metal-deco",e.setAttribute("aria-hidden","true");let t=null,o=()=>{if(t)return;let d=a.getBoundingClientRect();if(d.width<20||d.height<20)return;let l=getComputedStyle(a),s=a.querySelector("svg use"),n=a.querySelector("svg"),L=s?.getAttribute("href")??"",p=n&&Math.round(n.getBoundingClientRect().width)||16,i=a.getAttribute("aria-label")||a.textContent?.trim()||"",f=Math.round(d.width),h=Math.round(d.height),C=Math.abs(f-h)<=2?Math.max(f,h):f;a.classList.add("has-metal"),a.append(e),t=(0,ae.createRoot)(e),t.render((0,M.jsx)(Ue,{btn:a,w:C,h,label:i,useHref:L,iconPx:Math.min(p,Math.round(h*.45)+4),fontSize:parseFloat(l.fontSize)||14}))},r=()=>{t&&(t.unmount(),t=null,e.remove(),a.classList.remove("has-metal"))};if(!("IntersectionObserver"in window)){o();return}new IntersectionObserver(d=>{for(let l of d)(l.isIntersecting?o:r)()},{rootMargin:"100px"}).observe(a)}function Ra(){document.querySelectorAll(qe).forEach(He)}export{Da as mountMetalButtons,Ra as mountMetalControls};
