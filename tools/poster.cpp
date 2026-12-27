// Offscreen GLES render of the same mesh and materials used on the site.
// Build command and vertex layout are in posters.cjs.
#include <cstdio>
#include <cstdlib>
#include <iostream>
#include <fstream>
#include <vector>
#include <string>
using namespace std;
using U=unsigned;
using P=void*;
extern "C" {
P eglGetDisplay(P);int eglInitialize(P,int*,int*);int eglChooseConfig(P,int*,P*,int,int*);
P eglCreatePbufferSurface(P,P,int*);P eglCreateContext(P,P,P,int*);int eglMakeCurrent(P,P,P,P);
U glCreateShader(U);void glShaderSource(U,int,const char**,const int*);void glCompileShader(U);
void glGetShaderiv(U,U,int*);void glGetShaderInfoLog(U,int,int*,char*);
U glCreateProgram();void glAttachShader(U,U);void glLinkProgram(U);void glUseProgram(U);
void glEnable(U);void glClear(U);void glViewport(int,int,int,int);int glGetAttribLocation(U,const char*);int glGetUniformLocation(U,const char*);void glUniform3f(int,float,float,float);void glUniform2f(int,float,float);
void glEnableVertexAttribArray(U);void glVertexAttribPointer(U,int,U,unsigned char,int,const void*);
void glDrawArrays(U,int,int);void glReadPixels(int,int,int,int,U,U,void*);
size_t WebPEncodeRGBA(const unsigned char*,int,int,int,float,unsigned char**);
}
int main(int argc,char**argv){
 int size=atoi(argv[1]),S=size*2;P d=eglGetDisplay(nullptr),cfg;
 int a[]={0x3033,1,0x3040,4,0x3021,8,0x3025,24,0x3038},n;
 if(!eglInitialize(d,nullptr,nullptr)||!eglChooseConfig(d,a,&cfg,1,&n)||!n)return 2;
 int b[]={0x3057,S,0x3056,S,0x3038},c[]={0x3098,2,0x3038};
 P surface=eglCreatePbufferSurface(d,cfg,b),ctx=eglCreateContext(d,cfg,nullptr,c);
 if(!eglMakeCurrent(d,surface,surface,ctx))return 3;
 auto prog=glCreateProgram();
 for(int i=0;i<2;i++){
   string src;getline(cin,src,'\0');
   const char*code=src.c_str();auto shader=glCreateShader(i?0x8B30:0x8B31);
   glShaderSource(shader,1,&code,nullptr);glCompileShader(shader);int ok;glGetShaderiv(shader,0x8B81,&ok);
   if(!ok){char log[2048];glGetShaderInfoLog(shader,2048,nullptr,log);cerr<<log;return 4;}
   glAttachShader(prog,shader);
 }
 glLinkProgram(prog);glUseProgram(prog);glEnable(0x0B71);glViewport(0,0,S,S);glClear(0x4100);
 float u[8];cin.read((char*)u,32);
 vector<float> mesh;float chunk[8];while(cin.read((char*)chunk,32))mesh.insert(mesh.end(),chunk,chunk+8);
 for(int i=0;i<3;i++){
  int k=glGetAttribLocation(prog,i==0?"position":i==1?"normal":"info");
  glEnableVertexAttribArray(k);glVertexAttribPointer(k,i==2?2:3,0x1406,0,32,mesh.data()+i*3);
 }
 glUniform3f(glGetUniformLocation(prog,"angles"),u[0],u[1],u[2]);
 glUniform3f(glGetUniformLocation(prog,"tint"),u[3],u[4],u[5]);
 glUniform2f(glGetUniformLocation(prog,"pose"),u[6],u[7]);
 glDrawArrays(4,0,mesh.size()/8);vector<unsigned char> frame(S*S*4),output(size*size*4);
 glReadPixels(0,0,S,S,0x1908,0x1401,frame.data());
 for(int y=0;y<size;y++)for(int x=0;x<size;x++){
   int total[4]={},off=((S-y*2-2)*S+x*2)*4,at=(y*size+x)*4;
   for(int d:{0,4,S*4,S*4+4})for(int k=0;k<4;k++)total[k]+=frame[off+d+k];
   for(int k=0;k<3;k++)output[at+k]=total[k]*255/max(total[3],1);
   output[at+3]=total[3]/4;
 }
 unsigned char* result;size_t len=WebPEncodeRGBA(output.data(),size,size,size*4,(size>=850?91:81),&result);
 fwrite(result,1,len,stdout);
}
