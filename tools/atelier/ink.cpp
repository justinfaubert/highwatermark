// Fixed-palette orthographic ink pass over the *evaluated* skinned Blender
// mesh. Four samples in each dimension. Normals drive broad bands of reflected
// colour. A second pass compares depth to ink creases as well as silhouettes.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <vector>
#include <png.h>
namespace {
using U=uint32_t;
constexpr int ss=4, width=256,height=224,W=width*ss,H=height*ss;
struct RGB{int r,g,b;};
RGB unpack(U c){return {int(c>>16),int((c>>8)&255),int(c&255)};}
constexpr U sw[][8]={
 {0x2d1222,0x6a2d16,0xa65711,0xcb7514,0xed9a0a,0xffbf2a,0xffdf72,0xffffdf},
 {0x36142b,0x794124,0xa96b40,0xc28a54,0xeaad69,0xffd88e,0xffedbe,0xfffef2},
 {0x200d27,0x361632,0x472047,0x592752,0x6e3568,0x80437b,0x9b548c,0xbf739e},
 {0x35172b,0x4a1937,0x5c2744,0x763356,0x884b70,0xa36380,0xc0759c,0xd78fa8},
 {0x160d22,0x261228,0x361934,0x47203d,0x572444,0x71385e,0x884c76,0xc48497},
 {0x371d46,0x664b71,0x8b6e89,0xa68bad,0xcbb9cf,0xe7dcef,0xfff8fe,0xffffff},
 {0x400d23,0x5c1530,0x7a152c,0x941727,0xad222b,0xd02b36,0xf14a46,0xff7662},
 {0x5a0f27,0x89152a,0xb02531,0xd72c32,0xe3443d,0xf5584e,0xff7367,0xff9c83},
 {0x461d20,0x9a4930,0xc66a37,0xdb8236,0xf39d4d,0xfeb96a,0xffda8c,0xffeeb1},
 {0x491c23,0x9a4930,0xc66a37,0xdb8236,0xf39d4d,0xfeb96a,0xffda8c,0xffeeb1},
 {0x180e1d,0x2c1727,0x462132,0x53273c,0x692336,0x9a3a3d,0xb95241,0xeb8058},
 {0x003348,0x076276,0x2167a7,0x2eb7cd,0x2bdacf,0x84f0ec,0xdcfaff,0xffffff},
 {0x190f22,0x331934,0x44203a,0x582242,0x6d3158,0x7e4562,0x96567b,0xc48796}
};
struct V{float x,y,z;};
struct T{int a,b,c;};
struct Pixel{float z; int mat; U rgb;};
std::vector<Pixel> samples(W*H);
std::vector<unsigned char> source;
int stride;
U light(float x,float y,float z,int mat,float depth,float a,float b){
    if(mat==9) {
        int t=4*(int(b)*stride+int(a));
        if(source[t+3]>64)return (source[t]<<16)|(source[t+1]<<8)|source[t+2];
    }
    const float q=1.0f/std::sqrt(std::max(.001f,x*x+y*y+z*z));
    x*=q; y*=q; z*=q;
    // Key to camera right, warm light from above, a cold grazing rim and
    // dark reflected ground. The far limbs take a cooler shade.
    float n=.48f*x-.52f*y+.71f*z;
    float f=2.75f+3.7f*n;
    if(mat<2){
        float mirror=.30f*x-.903f*y+.309f*z;
        f=2.5f+3.5f*n+1.25f*std::min(1.f,std::max(0.f,(mirror-.88f)*14.f));
        if (-z>.53f) f+=1.55f;
        if (-x>.64f&&-y>.32f)f+=1.55f;
        if (x>.88f) f+=.63f;
    }
    if(mat==4||mat==12) f-=.8f;
    if(mat==2) f-=.64f;
    if (depth>4)f-=1.6f;
    if (x<-.87f && z>.06f)f=std::max(f,4.5f);
    if (y>-.14f&&z<.05f)f-=1.4f;
    return sw[mat][std::clamp(int(f+.5f),0,7)];
}
}
extern "C" int profile(const char *file){
    png_image img{};
    img.version=PNG_IMAGE_VERSION;
    if(!png_image_begin_read_from_file(&img,file))return 1;
    img.format=PNG_FORMAT_RGBA;stride=img.width;
    source.resize(PNG_IMAGE_SIZE(img));
    if(!png_image_finish_read(&img,nullptr,source.data(),0,nullptr))return 2;
    png_image_free(&img);
    return 0;
}
extern "C" void paint(unsigned char *out,int size,int nverts,int ntris,const T *tris,const int *types,
        const V *pos,const V *normal,const float *uv){
    const float k=size*ss/282.f;
    std::vector<V> projected(nverts);
    std::fill(samples.begin(),samples.end(),Pixel{900,-1,0});
    for(int i=0;i<nverts;i++){
        V v=pos[i];
        projected[i]={128*ss+v.x*k-.5f,206*ss-v.z*k-.5f,v.y};
    }
    for(int j=0;j<ntris;j++){
        const T t=tris[j];
        const V a=projected[t.a],b=projected[t.b],c=projected[t.c];
        const float ux=b.x-a.x,uy=b.y-a.y,vx=c.x-a.x,vy=c.y-a.y;
        const float det=ux*vy-uy*vx;
        if(std::abs(det)<.00001f)continue;
        const float inv=1.f/det;
        int xa=std::max(0,int(std::ceil(std::min({a.x,b.x,c.x}))));
        int xb=std::min(W-1,int(std::max({a.x,b.x,c.x})));
        int ya=std::max(0,int(std::ceil(std::min({a.y,b.y,c.y}))));
        int yb=std::min(H-1,int(std::max({a.y,b.y,c.y})));
        const V p=normal[t.a],q=normal[t.b],r=normal[t.c];
        for(int y=ya;y<=yb;y++)for(int x=xa;x<=xb;x++){
            const float u=((x-a.x)*vy-(y-a.y)*vx)*inv;
            if(u<-.0001f)continue;
            const float v=(ux*(y-a.y)-uy*(x-a.x))*inv,w=1-u-v;
            if(v<-.0001f||w<-.0001f)continue;
            float d=w*a.z+u*b.z+v*c.z;
            Pixel& px=samples[y*W+x];
            if(d>=px.z)continue;
            float tx=w*uv[t.a*2]+u*uv[t.b*2]+v*uv[t.c*2];
            float ty=w*uv[t.a*2+1]+u*uv[t.b*2+1]+v*uv[t.c*2+1];
            px={d,types[j],light(w*p.x+u*q.x+v*r.x,w*p.y+u*q.y+v*r.y,w*p.z+u*q.z+v*r.z,types[j],d,tx,ty)};
        }
    }
    for(int y=0;y<height;y++)for(int x=0;x<width;x++){
        int rr=0,gg=0,bb=0,count=0;
        for(int yy=y*ss;yy<y*ss+ss;yy++)for(int xx=x*ss;xx<x*ss+ss;xx++){
            const int i=yy*W+xx;
            const Pixel p=samples[i];
            if(p.mat<0)continue;
            U colour=p.rgb;
            // Slightly heavier outer contour than internal lines. Keep the
            // hand-painted details inside the face.
            if(xx>3&&xx<W-4&&yy>3&&yy<H-4){
                for(int n:{-4,4,-4*W,4*W}){
                    if(samples[i+n].mat<0){colour=sw[p.mat][0];break;}
                }
                if(p.mat!=9)for(int n:{-2,2,-2*W,2*W}){
                    if(samples[i+n].z-p.z>11.5f){colour=sw[p.mat][0];break;}
                }
            }
            RGB col=unpack(colour);
            rr+=col.r;gg+=col.g;bb+=col.b;count++;
        }
        if(count){
            out[0]=rr/count;out[1]=gg/count;out[2]=bb/count;out[3]=(255*count+8)/16;
        }
        out+=4;
    }
}
extern "C" int sheet(const char *file,const unsigned char *data,int w,int h){
    png_image img{};
    img.version=PNG_IMAGE_VERSION;img.width=w;img.height=h;img.format=PNG_FORMAT_RGBA;
    return png_image_write_to_file(&img,file,0,data,0,nullptr);
}
