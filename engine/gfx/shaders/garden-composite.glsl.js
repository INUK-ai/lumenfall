// Compact deferred compositor for Lumenfall. The general engine compositor exceeds
// the ANGLE D3D11 shader compiler budget on some Windows drivers. This pass retains
// normals, material response, contact AO, cast visibility, GI, rigid layered haze,
// emission and light debug views, with eight lights and one visibility ray per light. Behind the play plane every
// term is a function of the px's own layer (no screen-space shadow or bounce), so far planes never re-form with the camera.
import { HEADER, SRGB, DEPTH, SCROLL_CLASS } from './common.glsl.js';
import { MAT_RECEIVE_SCALE } from '../material.js';
export const MAX_POINTS=8;
export const MAX_AREAS=8;
export const COMPOSITE_FS=`${HEADER}
${SRGB}
${DEPTH}
${SCROLL_CLASS}
uniform sampler2D u_albedo,u_aux,u_sunTex,u_giTex,u_shaftsTex,u_scene,u_mat,u_matTab;
uniform vec2 u_invBuf,u_camera;
uniform vec3 u_ambNear,u_ambFar,u_sunColor,u_ambNearF,u_ambFarF,u_sunColorF;
uniform vec4 u_sun,u_light,u_gi,u_giFar,u_far2,u_actor,u_far;
uniform vec3 u_fogNear,u_fogFar;
uniform vec4 u_fog,u_matK;
uniform vec4 u_frz,u_frzBand[MAX_CLS],u_shaftCol;
uniform vec3 u_shaft;
uniform int u_frzCls;
uniform ivec2 u_clsScroll[MAX_CLS];
uniform vec4 u_ptPos[8],u_ptCol[8],u_ptExt[8];
uniform int u_ptCount,u_mode;
uniform vec3 u_ptT,u_ptV;
uniform vec4 u_ptOpt,u_ptQ;
uniform vec2 u_ptN;
uniform float u_giRange;
uniform vec4 u_back;
out vec4 o;
float visibility(vec2 p,vec2 lamp,bool solid){
  vec2 d=lamp-p;float dist=length(d);int steps=int(clamp(ceil(dist/6.0),1.0,24.0));
  float own=0.0,other=0.0;bool inOwn=solid;ivec2 hi=textureSize(u_scene,0)-1;
  for(int k=0;k<24;k++){
    if(k>=steps)break;
    vec2 at=p+d*((float(k)+0.7)/float(steps));
    float occ=texelFetch(u_scene,clamp(ivec2(at),ivec2(0),hi),0).a;
    float span=dist/float(steps);
    if(inOwn){if(occ>.5)own+=span;else inOwn=false;}
    else if(occ>.5)other+=span;
  }
  return exp(-own/max(u_ptOpt.y,1.0))*max(exp(-max(0.0,other-u_ptOpt.w)/max(u_ptOpt.z,1.0)),u_ptOpt.x);
}
float lampValue(float v){
  if(v>=u_ptT.x)return u_ptV.x;
  if(v>=u_ptT.y)return mix(u_ptV.y,u_ptV.x,(v-u_ptT.y)/max(.001,u_ptT.x-u_ptT.y));
  if(v>=u_ptT.z)return mix(u_ptV.z,u_ptV.y,(v-u_ptT.z)/max(.001,u_ptT.y-u_ptT.z));
  return u_ptV.z*clamp((v-u_ptT.z*u_ptQ.y)/max(.001,u_ptT.z*(1.0-u_ptQ.y)),0.0,1.0);
}
void main(){
  ivec2 px=ivec2(gl_FragCoord.xy);vec2 uv=gl_FragCoord.xy*u_invBuf;
  vec4 a=texelFetch(u_albedo,px,0),aux=texelFetch(u_aux,px,0);
  float zb=floor(aux.r*255.0+.5),z=zb/255.0;
  vec3 albedo=srgbToLinear(a.rgb);
  bool behind=z>Z_BEHIND;
  int cls=scrollClass(zb),lc=u_frzCls>=0?u_frzCls:cls;
  vec3 air=vec3(0.0);
  if(u_frz.z>.5&&u_frzBand[lc].w>.5){
    vec4 band=u_frzBand[lc];vec2 at=vec2(px+u_clsScroll[lc])*.5;
    at=clamp(at,vec2(.5),vec2(band.y,band.z)-.5);
    vec4 sh=textureLod(u_shaftsTex,vec2(at.x,at.y+band.x)*u_frz.xy,0.0);
    air=sh.rgb*u_shaft.z;
  }else if(u_frz.z<.5)air=textureLod(u_shaftsTex,uv,0.0).rgb*u_shaft.z;
  if(zb>254.5){o=vec4(u_mode==2?vec3(1.0):u_mode==3?air:albedo*u_light.w+air,0.0);return;}
  if(zb<.5){o=vec4(0.0);return;}
  vec2 n=(aux.ba*255.0-128.0)/127.0;
  vec4 mat=vec4(1,0,0,0);float ao=0.0;
  if(u_matK.x>.5){
    vec2 mb=texelFetch(u_mat,px,0).rg;int mid=int(mb.r*255.0+.5);ao=mb.g;
    if(mid>0){mat=texelFetch(u_matTab,ivec2(mid,0),0);mat.x*=${MAT_RECEIVE_SCALE.toFixed(7)};}
  }
  float foreground=mix(u_light.x,1.0,smoothstep(Z_FRAME,Z_FULL_FG,z));
  vec3 fill=mix(behind?u_ambNearF:u_ambNear,behind?u_ambFarF:u_ambFar,clamp((z-Z_FRONT)/(Z_FAR-Z_FRONT),0.0,1.0));
  fill*=max(.1,1.0-u_far2.z*n.y)*(1.0-ao*u_matK.y);
  float sunVis=behind?1.0:textureLod(u_sunTex,uv,0.0).r;   // rigid: a far plane takes no screen-space shadow
  float normalLight=clamp(u_sun.w+u_sun.z*dot(n,u_sun.xy),0.0,2.0);
  vec3 key=(behind?u_sunColorF:u_sunColor)*normalLight*sunVis*(1.0-ao*u_matK.z);
  vec3 gi=behind?u_giFar.rgb:textureLod(u_giTex,uv,0.0).rgb*u_gi.x;   // rigid: constant skylight behind, bounce in front
  if(!behind&&u_giRange>0.0)gi=gi*gi*u_giRange;
  vec3 lamps=vec3(0.0),spec=vec3(0.0);
  if(!behind){
    for(int i=0;i<8;i++){
      if(i>=u_ptCount)break;
      vec4 lp=u_ptPos[i],col=u_ptCol[i],ex=u_ptExt[i];
      vec2 d=lp.xy-gl_FragCoord.xy;float dist=length(d),de=length(vec2(d.x,d.y/max(ex.x,.1)));
      if(de>lp.w)continue;
      float v=exp(-de/max(abs(lp.z),1.0));
      float vis=visibility(gl_FragCoord.xy,lp.xy,a.a>.5&&z>=PLAY_Z_MIN-.004);
      v*=vis*clamp(1.0+u_ptN.x*dot(n,d/max(dist,1.0)),.5,1.5);
      float gain=lampValue(v);
      if(col.a<0.0&&zb>=ZB_ACTOR_MIN&&zb<=ZB_ACTOR_MAX)gain*=u_ptQ.z;
      lamps+=col.rgb*gain;
      float gloss=pow(max(0.0,dot(vec3(n,sqrt(max(0.0,1.0-dot(n,n)))),normalize(vec3(d,24.0)))),12.0);
      spec+=col.rgb*gloss*mat.y*vis*.15;
    }
  }
  vec3 light=(fill+(key+gi+lamps)*mat.x)*foreground;
  if(zb>=ZB_ACTOR_MIN&&zb<=ZB_ACTOR_MAX&&u_actor.a>.5)light=max(light,u_actor.rgb);
  vec3 lit=albedo*light+spec;
  float maximum=max(lit.r,max(lit.g,lit.b));if(maximum>u_far.y&&u_far.y>0.0)lit*=u_far.y/maximum;
  lit+=albedo*aux.g*4.0*u_light.y;
  float fog=0.0;if(behind){float d=clamp((z-u_fog.y)/max(.001,1.0-u_fog.y),0.0,1.0);fog=1.0-exp(-2.0*u_fog.x*d*d);}
  vec3 mist=mix(u_fogNear,u_fogFar,clamp((z-u_fog.y)/max(.001,1.0-u_fog.y),0.0,1.0));
  vec3 result=mix(lit,mist,fog)+(behind?air:vec3(0.0));
  if(behind){float b=floor(a.a*255.0+.5),lay=step(127.5,b)*(b-128.0)/127.0,sh=(1.0-step(127.5,b))*b/127.0;result=result*(1.0-u_back.w*sh)+(albedo*.4+mix(.02,.06,smoothstep(.65,.9,z)))*u_back.rgb*u_sunColorF*max(0.0,lay);}
  o=vec4(u_mode==1?vec3(fog):u_mode==2?light:u_mode==3?air:result,0.0);
}
`;
