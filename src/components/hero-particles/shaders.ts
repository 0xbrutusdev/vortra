export const vertexShader=/* glsl */`
uniform float uTime;
uniform float uScroll;
uniform float uReduced;
uniform float uPixelRatio;
attribute vec4 aParam;
attribute vec3 aScatter;
attribute float aSeed;
attribute float aSize;
varying vec3 vColor;
varying float vAlpha;
const float PI=3.14159265359;
vec3 bladePoint(float rawU,float v,float blade){
  float u=.001+clamp(rawU,0.,1.)*.998;
  float a=-.55+u*1.9,r=.48+u*1.27,w=.015+pow(sin(PI*u),.8)*.42;
  vec2 p=vec2(cos(a),sin(a))*(r+cos(v)*w);
  float q=blade*PI*.5;
  return vec3(p.x*cos(q)-p.y*sin(q),p.x*sin(q)+p.y*cos(q),sin(v)*(.025+.1*sin(PI*u))+sin(u*PI*1.3)*.28);
}
void main(){
  float t=uTime*(1.-uReduced),u=aParam.x,v=aParam.y,type=aParam.w;
  vec3 target,normalDirection;
  if(type<.5){
    if(uReduced<.5){u=fract(u+t*(.023+aSeed*.009));v+=t*.08;}
    target=bladePoint(u,v,aParam.z);
    vec3 du=bladePoint(u+.0008,v,aParam.z)-bladePoint(u-.0008,v,aParam.z);
    vec3 dv=bladePoint(u,v+.001,aParam.z)-bladePoint(u,v-.001,aParam.z);
    normalDirection=normalize(cross(du,dv));
  }else if(type<1.5){
    v+=t*.13;float y=1.-2.*u,r=sqrt(max(0.,1.-y*y));
    normalDirection=vec3(r*cos(v),y,r*sin(v));target=normalDirection*.29;
  }else if(type<2.5){
    if(uReduced<.5)u=fract(u+t*.025);
    float a=u*PI*2.,r=.49+.018*cos(v);
    target=vec3(r*cos(a),r*sin(a),.018*sin(v)+.04);
    normalDirection=vec3(cos(a)*cos(v),sin(a)*cos(v),sin(v));
  }else{
    target=aScatter+vec3(sin(t*.12+aSeed*PI*2.)*.12,cos(t*.1+aSeed*PI*2.)*.12,0.);
    normalDirection=vec3(0.,0.,1.);
  }
  float assembly=uReduced>.5?1.:smoothstep(aSeed*.36,1.8+aSeed*.65,uTime);
  float drift=uReduced>.5?0.:sin(t*.7+aSeed*PI*2.)*.018;
  vec3 p=type>2.5?target:mix(aScatter,target,assembly)+aScatter*(uScroll*.35+drift);
  vec4 viewPosition=modelViewMatrix*vec4(p,1.);
  vec3 n=normalize(normalMatrix*normalDirection),light=normalize(vec3(-.4,.6,1.));
  float diffuse=max(dot(n,light),0.),specular=pow(max(dot(reflect(-light,n),normalize(-viewPosition.xyz)),0.),18.);
  vColor=color*(.55+diffuse*.65)+vec3(specular*.55);
  float shimmer=.88+.12*sin(t*.9+aSeed*31.);
  vAlpha=(type>2.5?.24:.72)*shimmer*(1.-uScroll*.65);
  if(type<.5)vAlpha*=.25+.75*sin(PI*clamp(u,0.,1.));
  gl_PointSize=clamp(2.6*aSize*uPixelRatio*(6.6/max(1.,-viewPosition.z)),.7,6.*uPixelRatio);
  gl_Position=projectionMatrix*viewPosition;
}
`;

export const fragmentShader=/* glsl */`
varying vec3 vColor;
varying float vAlpha;
void main(){
  float radius=length(gl_PointCoord-.5)*2.;
  if(radius>1.)discard;
  float glow=exp(-radius*radius*3.5)*(1.-smoothstep(.65,1.,radius));
  gl_FragColor=vec4(vColor,vAlpha*glow);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
