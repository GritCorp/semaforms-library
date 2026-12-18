/* SPDX-License-Identifier: BSD-2-Clause
BSD 2-Clause License

Copyright (c) 2026, Gritcorp
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice,
   this list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE
LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES, LOSS OF USE, DATA, OR PROFITS, OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
*/
#pragma once
// SEMAFORMS · generated source preview · C++17
// Include this header in a target linked to juce::juce_gui_basics.
// semaforms::Element pad { "CTL-01" };
// pad.onChange = [] (double x, double y) { /* normalised values */ };
// pad.setValues (0.25, 0.75); // message thread, no notification
// Use setPalette() for host colours. Components draw preview data, not a DSP engine.
#include <cmath>
#include <array>
#include <functional>
#include <string_view>
#include <algorithm>
#ifndef SEMAFORMS_GEOMETRY_ONLY
#include <juce_gui_basics/juce_gui_basics.h>
#endif

namespace semaforms {
struct Entry {
    const char *id, *name, *parameter, *units, *secondary;
    int low, high;
    bool logarithmic;
    double steps() const { return logarithmic ? 100.0 : high-low; }
    double snap(double x) const { return std::round(std::clamp(x,0.,1.)*steps())/steps(); }
    double value(double x) const {
        return std::round(logarithmic ? low*std::pow(double(high)/low,x) : low+(high-low)*x);
    }
};
inline constexpr Entry entries[] = {
    {"SIG-01", "oscilloscope", "Zoom", "\u00d7", "", 1, 8, false},
    {"SIG-02", "stereo overlay", "Delay", "\u00b0", "", 0, 180, false},
    {"SIG-03", "phase portrait", "Phase", "\u00b0", "", 0, 180, false},
    {"SIG-04", "persistence", "Decay", " traces", "", 1, 24, false},
    {"SIG-05", "transient map", "Threshold", "%", "", 0, 100, false},
    {"SIG-06", "zero crossings", "Cycles", " cycles", "", 1, 8, false},
    {"SIG-07", "correlation", "Correlation", "%", "", -100, 100, false},
    {"SIG-08", "pulse width", "Width", "%", "", 1, 99, false},
    {"SIG-09", "mid side", "Side", "%", "", 0, 100, false},
    {"SIG-10", "cycle stack", "Depth", " layers", "", 1, 12, false},
    {"SIG-11", "lissajous", "Ratio", ":2", "", 1, 9, false},
    {"SIG-12", "clipped peaks", "Ceiling", "%", "", 5, 100, false},
    {"SIG-13", "sample slices", "Slice", " / 12", "", 1, 12, false},
    {"SIG-14", "waveform fold", "Drive", "\u00d7", "", 1, 8, false},
    {"SIG-15", "phase offset", "Offset", "\u00b0", "", 0, 360, false},
    {"SPC-01", "spectral ridge", "Peak", " Hz", "", 20, 20000, true},
    {"SPC-02", "filter response", "Cutoff", " Hz", "", 20, 20000, true},
    {"SPC-03", "spectrogram", "Pitch", "%", "", 0, 100, false},
    {"SPC-04", "harmonic ladder", "Fundamental", " Hz", "", 50, 500, false},
    {"SPC-05", "octave bands", "Band", " / 10", "", 1, 10, false},
    {"SPC-06", "formants", "Vowel", "%", "", 0, 100, false},
    {"SPC-07", "peak hold", "Hold", " ms", "", 0, 2000, false},
    {"SPC-08", "spectral flux", "Flux", "%", "", 0, 100, false},
    {"SPC-09", "partial trails", "Drift", "%", "", 0, 100, false},
    {"SPC-10", "stereo spread", "Width", "%", "", 0, 100, false},
    {"SPC-11", "spectral tilt", "Tilt", " dB/oct", "", -6, 6, false},
    {"SPC-12", "comb response", "Delay", " ms", "", 1, 12, false},
    {"SPC-13", "noise floor", "Floor", " dB", "", -96, -24, false},
    {"SPC-14", "band energy", "Balance", "%", "", 0, 100, false},
    {"SPC-15", "centroid", "Highs", "%", "", 0, 100, false},
    {"SEQ-01", "glyph score", "Beat", " / 16", "", 1, 16, false},
    {"SEQ-02", "multiple playheads", "Time", " ticks", "", 0, 12000, false},
    {"SEQ-03", "euclidean rings", "Pulses", " / 16", "", 0, 16, false},
    {"SEQ-04", "probability", "Chance", "%", "", 0, 100, false},
    {"SEQ-05", "note lengths", "Length", " steps", "", 1, 16, false},
    {"SEQ-06", "ratchets", "Repeats", " hits", "", 1, 8, false},
    {"SEQ-07", "swing", "Swing", "%", "", 50, 85, false},
    {"SEQ-08", "velocity", "Velocity", " MIDI", "", 0, 127, false},
    {"SEQ-09", "polymeter", "Meter", " beats", "", 2, 9, false},
    {"SEQ-10", "gate mask", "Gates", " / 16", "", 0, 16, false},
    {"SEQ-11", "reverse", "Reverse", "%", "", 0, 100, false},
    {"SEQ-12", "loop window", "Start", " beats", "", 0, 12, false},
    {"SEQ-13", "subdivisions", "Division", " parts", "", 1, 16, false},
    {"SEQ-14", "accents", "Interval", " steps", "", 2, 9, false},
    {"SEQ-15", "phase shift", "Phase", "\u00b0", "", 0, 360, false},
    {"CTL-01", "XY cross", "X", "%", "Y", 0, 100, false},
    {"CTL-02", "split glyph", "Split", "%", "", 0, 100, false},
    {"CTL-03", "perimeter slider", "Amount", "%", "", 0, 100, false},
    {"CTL-04", "bipolar trim", "Trim", " dB", "", -12, 12, false},
    {"CTL-05", "two point range", "Low", "%", "High", 0, 100, false},
    {"CTL-06", "vector mixer", "Mix A", "%", "", 0, 100, false},
    {"CTL-07", "stepped switch", "Position", " / 6", "", 1, 6, false},
    {"CTL-08", "pressure pad", "Pressure", "%", "", 0, 100, false},
    {"CTL-09", "ribbon", "Position", "%", "", 0, 100, false},
    {"CTL-10", "concentric dial", "Outer", "%", "Inner", 0, 100, false},
    {"CTL-11", "crossfade", "Blend", "%", "", 0, 100, false},
    {"CTL-12", "gate latch", "Latch", "", "", 0, 1, false},
    {"CTL-13", "angle", "Angle", "\u00b0", "", 0, 180, false},
    {"CTL-14", "spread", "Spread", "%", "", 0, 100, false},
    {"CTL-15", "four corners", "X", "%", "Y", 0, 100, false},
    {"MOD-01", "breakpoints", "Height", "%", "Time", 0, 100, false},
    {"MOD-02", "attractor", "Orbit", "%", "", 0, 100, false},
    {"MOD-03", "routing matrix", "Route", " / 36", "", 1, 36, false},
    {"MOD-04", "sample hold", "Interval", " steps", "", 1, 12, false},
    {"MOD-05", "random walk", "Step", "%", "", 0, 100, false},
    {"MOD-06", "envelope", "Attack", " ms", "", 0, 2000, false},
    {"MOD-07", "slew", "Slew", "%", "", 0, 100, false},
    {"MOD-08", "LFO bank", "Rate", " Hz", "", 1, 8, false},
    {"MOD-09", "branching paths", "Branch", "%", "", 0, 100, false},
    {"MOD-10", "phase warp", "Warp", "%", "", 0, 100, false},
    {"MOD-11", "feedback", "Feedback", "%", "", 0, 100, false},
    {"MOD-12", "curve bias", "Bias", "%", "", -100, 100, false},
    {"MOD-13", "sidechain", "Depth", "%", "", 0, 100, false},
    {"MOD-14", "quantizer", "Levels", " levels", "", 2, 16, false},
    {"MOD-15", "macro fan", "Macro", "%", "", 0, 100, false},
    {"MTR-01", "six channel peaks", "Input", " dB", "", -60, 6, false},
    {"MTR-02", "loudness history", "Window", " s", "", 1, 30, false},
    {"MTR-03", "stereo balance", "Pan", "%", "", -100, 100, false},
    {"MTR-04", "gain reduction", "Threshold", " dB", "", -36, 0, false},
    {"MTR-05", "peak hold", "Hold", " ms", "", 0, 5000, false},
    {"MTR-06", "headroom", "Level", " dB", "", -36, 0, false},
    {"MTR-07", "clip count", "Drive", " dB", "", 0, 24, false},
    {"MTR-08", "crest factor", "Peaks", "%", "", 0, 100, false},
    {"MTR-09", "phase LED", "Phase", "\u00b0", "", 0, 180, false},
    {"MTR-10", "gate state", "Threshold", "%", "", 0, 100, false},
    {"MTR-11", "MIDI activity", "Activity", "%", "", 0, 100, false},
    {"MTR-12", "voice usage", "Voices", " / 32", "", 0, 32, false},
    {"MTR-13", "transport", "Position", "%", "", 0, 100, false},
    {"MTR-14", "clock drift", "Drift", " ms", "", -50, 50, false},
    {"MTR-15", "buffer load", "Load", "%", "", 0, 100, false},
    {"NOT-01", "Glyph alphabet", "Sign", " / 12", "", 1, 12, false},
    {"NOT-02", "Graphic score", "Duration", " beats", "", 1, 8, false},
    {"NOT-03", "Duration glyphs", "Length", " beats", "", 1, 8, false},
    {"NOT-04", "Articulation", "Attack", "%", "", 0, 100, false},
    {"NOT-05", "Polyphonic notation", "Voices", " lines", "", 1, 6, false},
    {"NOT-06", "Gesture notation", "Gesture", "%", "", 0, 100, false},
    {"NOT-07", "Relative notation", "Interval", " st", "", -6, 6, false},
    {"NOT-08", "Conditional notation", "Condition", "", "", 0, 1, false},
    {"NOT-09", "Density notation", "Density", " signs", "", 1, 16, false},
    {"NOT-10", "Spatial notation", "Position", "%", "", 0, 100, false},
    {"NOT-11", "Transformation", "Stage", " / 6", "", 1, 6, false},
    {"NOT-12", "Hierarchical notation", "Node", " / 6", "", 1, 6, false},
    {"NOT-13", "Generative notation", "Seed", "", "", 1, 64, false},
    {"NOT-14", "Audiovisual notation", "Frame", " / 16", "", 1, 16, false},
    {"NOT-15", "Open score", "Space", "%", "", 0, 100, false},
    {"mixer", "Mixer", "Selected", "", "", 0, 1, false},
    {"sequencer", "Sequencer", "Selected", "", "", 0, 1, false},
    {"generator", "Generator", "Selected", "", "", 0, 1, false},
    {"rhythm", "Rhythm", "Selected", "", "", 0, 1, false},
    {"envelope", "Compact envelope", "Attack", " ms", "", 0, 2000, false},
    {"tuning", "Compact tuning", "Fine", " ct", "", -50, 50, false},
    {"lower", "Compact lower row", "Attack", "%", "", 0, 100, false},
    {"signature", "Circular sound signature", "Matter", "%", "", 0, 100, false},
    {"interference", "Animated interference", "Interference", "%", "", 0, 100, false},
    {"highlight", "Shocking Pink", "Role", "", "", 1, 8, false},
    {"gain-strip", "Layer gain and mute", "Gain", " dB", "", -60, 12, false},
    {"level-rings", "Seven gain rings", "Master", "%", "", 0, 100, false},
    {"lane-score", "Editable lane score", "Length", " steps", "", 1, 16, false},
    {"lane-motion", "Lane and copy controls", "Offset", "%", "", 0, 100, false},
    {"lane-commands", "Phrase actions", "Action", "", "", 1, 3, false},
    {"generator-actions", "Phrase commands", "Action", "", "", 1, 3, false},
    {"generator-lanes", "Generation across six lanes", "Notes", "", "", 1, 16, false},
    {"generator-shapes", "Generation settings", "Dispersion", "%", "", 0, 100, false},
    {"rhythm-bands", "Three rhythm grids", "Density", "%", "", 0, 100, false},
    {"rhythm-rows", "Three direct layer routes", "Route", "", "", 1, 3, false},
    {"pulse-ring", "Euclidean pulse ring", "Pulses", "", "", 0, 29, false},
    {"layer-strip", "Six voice selectors", "Layer", "", "", 1, 6, false},
    {"sound-parameters", "Voice parameters", "Matter", "%", "", 0, 100, false},
    {"voice-kind", "Voice kind", "Kind", "", "", 1, 2, false},
    {"switches", "Latch and loop", "Mode", "", "", 1, 3, false},
    {"harmony", "Harmony and phrase", "Scale", "", "", 1, 3, false},
    {"rhythm-settings", "Rhythm controls", "Rotation", "", "", 0, 28, false},
    {"graphic-score", "Graphic score", "Duration", " beats", "", 1, 8, false},
    {"spectral-ridge", "Spectral ridge", "Peak", " Hz", "", 20, 20000, true},
    {"persistence", "Persistence", "Decay", " traces", "", 1, 24, false},
    {"xy-cross", "XY cross", "X", "%", "Y", 0, 100, false},
    {"heads", "Multiple playheads", "Time", " ticks", "", 0, 12000, false},
    {"theme-editor", "Colour editor", "Role", "", "", 1, 8, false},
    {"palettes", "Theme presets", "Role", "", "", 1, 8, false},
    {"lane-setup", "Lane setup", "Grid", "", "", 1, 4, false},
    {"generation", "Phrase generation", "Density", "%", "", 0, 100, false},
    {"mix-commands", "Mixer actions", "Action", "", "", 1, 3, false},
    {"rhythm-commands", "Rhythm actions", "Action", "", "", 1, 3, false},
    {"audition", "Voice audition", "Frequency", " cycles", "", 1, 8, false},
};
inline const Entry* findEntry(std::string_view id) {
    for (auto& e: entries) if (e.id==id) return &e;
    return nullptr;
}

template<class Surface>
void drawElement(Surface& g, const Entry& entry, double x, double y, double time=0) {
    using namespace std;
    const auto id=string_view(entry.id);
    x=entry.snap(x);
    const double v=entry.value(x);
const double pi=3.141592653589793,tau=2*pi;
const int P=0,I=1,M=2,H=3,S=4,B=5,R=6;
auto frac=[](double a){return a-floor(a);};
auto clip=[](double a,double lo,double hi){return a<lo?lo:a>hi?hi:a;};
auto noise=[&](double i){return frac(sin(i*45.432+1.23)*43758);};
auto bell=[](double a,double m,double w){return exp(-pow((a-m)/w,2));};
auto audio=[&](double u){return sin(u*409)*cos(u*3.4*pi)*(.55+.35*sin(26*u)+.1*cos(120*u));};
auto energy=[&](double u){return .18+.64*bell(u,.22,.11)+.34*bell(u,.53,.05)+.52*bell(u,.8,.14);};
auto box=[&](double a,double b,double w,double h,int col){g.rect(w<0?a+w:a,h<0?b+h:b,abs(w),abs(h),col);};
auto line=[&](double a,double b,double d,double e,int col,double w){g.segment(a,b,d,e,col,w);};
auto dot=[&](double a,double b,double r,int col){g.disc(a,b,r,col);};
auto label=[&](const char* s,double a,double b,int col){g.text(s,a,b,col);};
auto number=[&](double n,double a,double b,int col){g.num(n,a,b,col);};
auto arc=[&](double a,double b,double r,double start,double span,int col,double w){
 for(int i=0;i<120;i++){double j=start+span*i/120,k=start+span*(i+1)/120;line(a+r*cos(j),b+r*sin(j),a+r*cos(k),b+r*sin(k),col,w);}
};
auto ring=[&](double a,double b,double r,int col,double w){arc(a,b,r,0,tau,col,w);};
auto field=[&](){line(74,75,206,75,H,1);line(140,10,140,140,H,1);ring(140,75,57,H,1);};
auto grid=[&](){for(int i=0;i<=8;i++)line(20+i*30,20,20+i*30,130,S,1);for(int i=0;i<=4;i++)line(20,22+i*26.5,260,22+i*26.5,S,1);};
auto head=[&](double a){line(a,18,a,132,R,1);for(int i=0;i<6;i++)box(a-4+i*.65,12+i,8-i*1.3,1,R);};
auto orbit=[&](double a,double b,double rx,double ry,double m,double n,double phase,int col){
 for(int i=0;i<360;i++){double j=tau*i/360,k=tau*(i+1)/360;line(a+rx*sin(m*j),b+ry*sin(n*j+phase),a+rx*sin(m*k),b+ry*sin(n*k+phase),col,1.3);}
};
auto glyph=[&](double index,double a,double b,int col,double size){
 double r=size/2,w=size*.29;
 if(index>=6){index-=6;ring(a,b,r*1.25,col,1);}
 if(index==0)line(a-r,b+r*.48,a+r,b-r*.48,col,w*1.8);
 if(index==1){line(a-r,b+r*.55,a-r*.32,b-r*.55,col,w);line(a-r*.32,b-r*.55,a+r*.32,b+r*.55,col,w);line(a+r*.32,b+r*.55,a+r,b-r*.55,col,w);}
 if(index==2){box(a-w/2,b-r,w,size,col);box(a-r,b-w/2,size,w,col);}
 if(index==3){for(int j=0;j<2;j++){line(a-r+j*r,b-r*.8,a+j*r,b,col,w);line(a+j*r,b,a-r+j*r,b+r*.8,col,w);}}
 if(index==4){line(a-r,b+r*.6,a,b-r*.8,col,w);line(a,b-r*.8,a+r,b+r*.6,col,w);line(a-r,b+r*.6,a+r,b+r*.6,col,w);}
 if(index==5){box(a-r,b-r,w,size,col);box(a+r-w,b-r,w,size,col);box(a-r,b+r-w,size,w,col);}
};
auto choices=[&](const char* first,const char* next,const char* last,double selected){
 for(int i=0;i<3;i++){box(20+80*i,50,78,50,i+1==selected?B:S);label(i==0?first:i==1?next:last,59+80*i,75,i+1==selected?P:I);}
};

    if(id=="SIG-01"){
        grid(); for(int i=0;i<240;i++){double u=i/240.; line(20+i,75+52*audio(u/v),21+i,75+52*audio((u+1./240)/v),I,1);} head(140);
        return;
    }
    if(id=="SIG-02"){
        grid();for(int j=0;j<2;j++)for(int i=0;i<240;i++){double a=i*.068+j*x*pi;line(20+i,75+39*sin(a),21+i,75+39*sin(a+.068),j?B:M,1.8);}
        return;
    }
    if(id=="SIG-03"){
        field();for(int j=0;j<8;j++)orbit(140,75,48+j,48+j,1,1,x*pi,j==7?B:H);
        return;
    }
    if(id=="SIG-04"){
        field();for(int j=0;j<v;j++)orbit(140,75,58,43,1,1,.65+(v-j-1)*.063,j==v-1?B:j<v/2?S:H);
        return;
    }
    if(id=="SIG-05"){
        grid();for(int i=0;i<120;i++){double a=.05+.9*noise(floor(i/10.))*exp(-(i%10)*.22)+.04*noise(i);box(20+2*i,112,1.5,-84*a,a>x?B:M);if(a>x&&i%10==0)box(20+2*i,121,5,7,I);}line(20,112-84*x,260,112-84*x,R,1);
        return;
    }
    if(id=="SIG-06"){
        grid();for(int i=0;i<240;i++)line(20+i,75+40*sin(i*tau*v/240),21+i,75+40*sin((i+1)*tau*v/240),I,1.5);
for(int i=0;i<=v*2;i++)dot(20+120*i/v,75,3,B);
        return;
    }
    if(id=="SIG-07"){
        grid();for(int j=0;j<7;j++)for(int i=0;i<240;i++){double w=.05+.012*j;line(20+i,122-90*bell(i/240.,x,w),21+i,122-90*bell((i+1)/240.,x,w),j==6?B:H,1.3);}head(20+240*x);
        return;
    }
    if(id=="SIG-08"){
        grid();for(int i=0;i<4;i++){double a=20+i*60,b=a+.6*v;line(a,110,a,36,I,1);line(a,36,b,36,B,3);line(b,36,b,110,I,1);line(b,110,a+60,110,I,1);}
        return;
    }
    if(id=="SIG-09"){
        grid();for(int i=0;i<240;i++){double u=i/240.;line(20+i,45+29*audio(u),21+i,45+29*audio(u+1./240),I,1);line(20+i,106+29*x*audio(1-u),21+i,106+29*x*audio(1-u-1./240),B,1);}
        return;
    }
    if(id=="SIG-10"){
        for(int j=0;j<=2*v;j++)for(int i=0;i<240;i++){double a=i*pi/60+j*.05,b=75+(j-v)*3.3;line(20+i,b+20*sin(a),21+i,b+20*sin(a+pi/60),j==v?B:H,j==v?2:1);}
        return;
    }
    if(id=="SIG-11"){
        field();orbit(140,75,57,57,v,2,.75,B);
        return;
    }
    if(id=="SIG-12"){
        grid();for(int i=0;i<240;i++){double a=audio(i/240.),b=audio((i+1)/240.);line(20+i,75-58*a,21+i,75-58*b,H,1);line(20+i,75-58*clip(a,-v/100,v/100),21+i,75-58*clip(b,-v/100,v/100),I,1);}
for(int j=-1;j<2;j+=2)line(20,75+j*.58*v,260,75+j*.58*v,B,1);
        return;
    }
    if(id=="SIG-13"){
        box(20*v,20,20,68,S);for(int i=0;i<240;i++){double u=i/240.;line(20+i,54+32*audio(u),21+i,54+32*audio(u+1./240),I,1);line(20+i,112+19*audio((u+v-1)/12),21+i,112+19*audio((u+v-1+1./240)/12),B,1.5);}head(20*v);
        return;
    }
    if(id=="SIG-14"){
        grid();for(int i=0;i<240;i++)line(20+i,75-32*asin(sin(v*sin(i*pi/80))),21+i,75-32*asin(sin(v*sin((i+1)*pi/80))),B,2);
        return;
    }
    if(id=="SIG-15"){
        for(int j=0;j<2;j++)for(int i=0;i<240;i++){double a=i*pi/60+j*x*tau;line(20+i,51-29*sin(a),21+i,51-29*sin(a+pi/60),j?B:M,1.7);}ring(140,111,20,H,1);line(140,111,140+20*cos(x*tau),111-20*sin(x*tau),B,2);
        return;
    }
    if(id=="SPC-01"){
        for(int j=0;j<13;j++){double last=85+j*3;for(int i=0;i<=240;i++){double a=85+j*3.5-(44+j*2)*bell(i/240.,x+.07*sin((12-j)*.32),.077)-5*sin(i*.15+j*.4)-2*cos(i*.41+j);if(i)line(19+i,last,20+i,a,j==12?B:j<6?H:M,1.2);last=a;}}head(20+240*x);
        return;
    }
    if(id=="SPC-02"){
        grid();for(int j=0;j<4;j++){double last=35;for(int i=0;i<=240;i++){double u=i/240.,a=35+92*clip((u-x)*(1.3+j*.8),0,1)-j*5*bell(u,x,.04);if(i)line(19+i,last,20+i,a,j==3?B:H,1.5);last=a;}}head(20+240*x);
        return;
    }
    if(id=="SPC-03"){
        for(int i=0;i<80;i++)for(int j=0;j<36;j++){double a=3.5+7*x+.6*sin(i*.15),d=abs(j-round(j/a)*a);box(20+i*3,128-j*3,3,3,d<.58?B:d<1?M:noise(i*j)>.45?S:H);}
        return;
    }
    if(id=="SPC-04"){
        for(int i=0;i<16;i++){double a=(i+1)*v*.03;box(20,126-i*7,a,3,i?M:B);dot(20+a,127-i*7,2,i?I:B);}
        return;
    }
    if(id=="SPC-05"){
        for(int i=0;i<10;i++){double h=110*energy(i/10.);box(23+24*i,130,17,-h,i==v-1?B:H);box(23+24*i,126-h,17,2,I);}
        return;
    }
    if(id=="SPC-06"){
        double last=122;for(int i=0;i<=240;i++){double u=i/240.,a=122-64*(bell(u,.10+.19*x,.058)+bell(u,.54-.15*x,.058)+bell(u,.67+.22*x,.058))+3*sin(92*u);if(i)line(19+i,last,20+i,a,I,2);last=a;}for(int i=0;i<3;i++)dot(20+240*(i==0?.10+.19*x:i==1?.54-.15*x:.67+.22*x),51,4,B);
        return;
    }
    if(id=="SPC-07"){
        grid();for(int i=0;i<80;i++){double a=86*energy(i/80.)*(.4+.6*noise(i));box(20+i*3,128,2,-a,H);box(20+i*3,126-a-34*x*noise(i+11),2,2,B);}
        return;
    }
    if(id=="SPC-08"){
        for(int i=0;i<60;i++){double a=45*energy(i/60.);box(20+4*i,125,3,-a,H);box(20+4*i,125-a,3,-x*65*pow(noise(i),3),B);}
        return;
    }
    if(id=="SPC-09"){
        grid();for(int j=0;j<6;j++){double last=122-j*17;for(int i=0;i<=240;i++){double a=122-j*17+x*10*sin(i*.04+j)+x*5*cos(i*.065-j);if(i)line(19+i,last,20+i,a,j==2?B:M,1.6);last=a;}}
        return;
    }
    if(id=="SPC-10"){
        field();for(int i=0;i<680;i++){double a=(noise(i)-.5)*82,d=(noise(i+721)-.5)*x*50;dot(140+a+d,75-a+d,1,i%7?M:B);}
        return;
    }
    if(id=="SPC-11"){
        grid();for(int i=0;i<240;i++)line(20+i,75-(i-120)*v/15+18*(noise(i)-.5),21+i,75-(i-119)*v/15+18*(noise(i+1)-.5),M,1);line(20,75+v*8,260,75-v*8,B,2);dot(140,75,3,I);
        return;
    }
    if(id=="SPC-12"){
        grid();double last=30;for(int i=0;i<=720;i++){double a=30-40*log10(.005+abs(cos(i*v*pi/720)));if(i)line(20+(i-1)/3.,last,20+i/3.,a,B,1.5);last=a;}
        return;
    }
    if(id=="SPC-13"){
        grid();for(int i=0;i<240;i++){double a=124-72*x-28*bell(i/240.,.41,.018);line(20+i,a-11*noise(i),21+i,a-11*noise(i+1),I,1);}line(20,119-72*x,260,119-72*x,B,1);
        return;
    }
    if(id=="SPC-14"){
        for(int i=0;i<3;i++){double a=i==0?1-x:i==1?1-abs(2*x-1):x;label(i==0?"Low":i==1?"Mid":"High",41,38+i*37,I);box(69,32+i*37,188,12,S);box(69,32+i*37,188*a,12,i==1?B:I);}
        return;
    }
    if(id=="SPC-15"){
        double sum=0,moment=0;for(int i=0;i<80;i++){double u=i/80.,a=.06+(1-x)*bell(u,.19,.12)+x*bell(u,.82,.12);sum+=a;moment+=a*u;box(20+3*i,126,2,-90*a,M);}head(20+240*moment/sum);dot(20+240*moment/sum,74,4,B);
        return;
    }
    if(id=="SEQ-01"){
        grid();for(int j=0;j<6;j++){glyph(j,10,26+19*j,I,10);for(int i=0;i<16;i++)if((i+j*2)%(j%3+3)==0)glyph(j,27+i*15,26+19*j,i==v-1?B:M,11);}head(27+(v-1)*15);
        return;
    }
    if(id=="SEQ-02"){
        grid();for(int j=0;j<2;j++){double a=j?1-frac(x*4):frac(x*3);for(int i=0;i<4-j;i++)box(20+60*i,41+j*55,54,10,H);double h=20+a*(240-60*j);line(h,20+j*55,h,72+j*55,j?B:R,2);label(j?"B":"A",h,14+j*55,I);}
        return;
    }
    if(id=="SEQ-03"){
        for(int j=0;j<3;j++){double r=27+15*j;ring(140,75,r,H,1);for(int i=0;i<16;i++){double a=tau*i/16,k=j==1?v:j==2?7:3;dot(140+r*sin(a),75-r*cos(a),frac(i*k/16.)<k/16.?4:1,j==1?B:I);}}
        return;
    }
    if(id=="SEQ-04"){
        for(int i=0;i<16;i++){double a=noise(i+1);box(21+i*15,128,10,-104*a,a<=x?B:H);}line(20,128-104*x,260,128-104*x,R,1.5);
        return;
    }
    if(id=="SEQ-05"){
        for(int i=0;i<6;i++){glyph(i,19,25+i*20,I,11);box(33,22+i*20,(i==2?v:2+i*2)*14,6,i==2?B:H);}dot(33+v*14,65,4,R);
        return;
    }
    if(id=="SEQ-06"){
        for(int j=0;j<4;j++)for(int i=0;i<v;i++){double a=20+60*j+60*i/v,h=90-60*i/v;line(a,122,a,122-h,j==1?B:I,2);line(a,122-h,a+50/v,122,M,1);}
        return;
    }
    if(id=="SEQ-07"){
        grid();for(int i=0;i<8;i++){double a=20+30*i;dot(a,50,3,I);line(a+15,55,a+v*.3,95,H,1);dot(a+v*.3,100,4,B);}head(110+v*.3);
        return;
    }
    if(id=="SEQ-08"){
        for(int i=0;i<48;i++){double h=12+noise(i)*21+x*78*bell(i,24,9);box(20+5*i,128,3,-h,i==24?B:M);}dot(141,110-78*x,4,B);
        return;
    }
    if(id=="SEQ-09"){
        for(int j=0;j<3;j++)for(int i=0;i<24;i++){double k=j==0?4:j==1?v:3;box(20+10*i,32+j*36,8,15,frac(i/k)==0?j==1?B:I:S);}
        return;
    }
    if(id=="SEQ-10"){
        double last=108;for(int i=0;i<16;i++){double h=(i*7)%16<v?40:108;line(20+i*15,last,20+i*15,h,I,1);line(20+i*15,h,35+i*15,h,h==40?B:M,2);box(20+i*15,120,13,6,h==40?B:H);last=h;}
        return;
    }
    if(id=="SEQ-11"){
        for(int i=0;i<240;i++)line(20+i,70+44*audio(i/240.),21+i,70+44*audio((i+1)/240.),i>=240*(1-x)?B:M,1);head(260-240*x);line(260,132,260-240*x,132,B,3);
        return;
    }
    if(id=="SEQ-12"){
        box(20+15*v,20,60,110,S);for(int i=0;i<240;i++)line(20+i,73+45*audio(i/240.),21+i,73+45*audio((i+1)/240.),I,1);for(int j=0;j<2;j++)line(20+15*v+j*60,20,20+15*v+j*60,130,B,2);box(20+15*v,128,60,3,B);
        return;
    }
    if(id=="SEQ-13"){
        for(int i=0;i<v;i++){double h=75+(i-(v-1)/2)*7;line(20,75,240,h,H,1);dot(240,h,2,B);box(20+240*i/v,133,204/v,4,I);}
        return;
    }
    if(id=="SEQ-14"){
        for(int i=0;i<16;i++){double a=frac(i/v)==0?1:.32;line(27+i*15,115,27+i*15,115-a*80,M,2);dot(27+i*15,115-a*80,a*4+1,a==1?B:I);}
        return;
    }
    if(id=="SEQ-15"){
        for(int j=0;j<2;j++){double r=38+18*j;ring(140,75,r,H,1);for(int i=0;i<8;i++){double a=tau*(i/8.+j*x);dot(140+r*sin(a),75-r*cos(a),i?2.5:6,j?B:I);}}
        return;
    }
    if(id=="CTL-01"){
        grid();double a=20+240*x,b=128-106*y;line(a,18,a,b-5,B,1);line(a,b+5,a,132,B,1);line(14,b,a-5,b,B,1);line(a+5,b,266,b,B,1);ring(a,b,4,R,1.6);
        return;
    }
    if(id=="CTL-02"){
        for(int j=0;j<4;j++){double a=24+j*30;glyph(j,35,a,I,17);box(58,a-6,188,12,H);box(58,a-6,188*x,12,j==2?B:I);dot(58+x*188,a,3,R);}
        return;
    }
    if(id=="CTL-03"){
        for(int i=0;i<=60;i++){double a=pi*(.75+1.5*i/60.);line(140+53*cos(a),75+53*sin(a),140+60*cos(a),75+60*sin(a),i<=60*x?B:H,2);}arc(140,75,44,pi*.75,pi*1.5*x,I,3);dot(140+44*cos(pi*(.75+1.5*x)),75+44*sin(pi*(.75+1.5*x)),5,B);
        return;
    }
    if(id=="CTL-04"){
        grid();line(140,18,140,132,I,1);box(134,75,12,-53*(2*x-1),B);box(120,126-106*x,40,4,I);line(80,75,200,75,R,1);
        return;
    }
    if(id=="CTL-05"){
        line(20,60,260,60,H,2);line(20+x*240,60,20+y*240,60,B,4);for(int j=0;j<2;j++){double a=20+(j?y:x)*240;box(a-4,51,8,18,I);}for(int i=0;i<48;i++)box(20+i*5,124,3,-energy(i/48.)*52,i>=48*x&&i<=48*y?B:H);
        return;
    }
    if(id=="CTL-06"){
        for(int i=0;i<6;i++){double a=i*tau/6,b=a+tau/6,r=10+50*(i?noise(i)*(1-x):x),s=10+50*(i==5?x:noise(i+1)*(1-x));line(140,75,140+61*sin(a),75-61*cos(a),H,1);line(140+r*sin(a),75-r*cos(a),140+s*sin(b),75-s*cos(b),I,1.5);dot(140+r*sin(a),75-r*cos(a),i?3:5,i?I:B);}
        return;
    }
    if(id=="CTL-07"){
        for(int j=1;j<=6;j++){double a=11+j*19;dot(25,a,4,j==v?B:H);for(int i=0;i<100;i++){double k=floor(i*j*.02);box(44+i*2,a-(frac(k*.5)>.1?6:0),2,2,j==v?B:M);}}
        return;
    }
    if(id=="CTL-08"){
        for(int j=0;j<21;j++)for(int i=0;i<45;i++){double a=x*bell(i,24,3+12*x)*bell(j,9,2+6*x);dot(30+5*i,25+5*j,.7+1.8*a,a>.42?B:a>.1?I:H);}
        return;
    }
    if(id=="CTL-09"){
        for(int j=-7;j<=7;j++)for(int i=0;i<120;i++){double a=i/120.;line(20+i*2,75+j*6*sin(pi*(a-x)),22+i*2,75+j*6*sin(pi*(a-x+1./120)),j?M:B,1);}dot(20+240*x,75,5,B);
        return;
    }
    if(id=="CTL-10"){
        for(int j=0;j<2;j++){double r=56-21*j;ring(140,75,r,S,7);arc(140,75,r,-pi/2,tau*(j?y:x),j?I:B,7);}
        return;
    }
    if(id=="CTL-11"){
        grid();for(int i=0;i<2;i++){for(int j=0;j<120;j++){double a=pi*j/240+i*pi/2;line(20+j*2,126-100*abs(cos(a)),22+j*2,126-100*abs(cos(a+pi/240)),i?B:I,2);}dot(20+240*x,126-100*abs(cos(pi*(x+i)/2)),4,R);}head(20+240*x);
        return;
    }
    if(id=="CTL-12"){
        for(int i=0;i<16;i++){box(20+i*15,46,14,i%4==0?-20:3,M);box(20+i*15,105,14,v?i%8<4?-28:3:i%4==0?-28:3,B);}label(v?"Held":"Momentary",140,129,I);
        return;
    }
    if(id=="CTL-13"){
        arc(140,120,94,pi,pi,I,1.5);line(46,120,234,120,H,1);line(140,120,140-94*cos(x*pi),120-94*sin(x*pi),B,2);dot(140-94*cos(x*pi),120-94*sin(x*pi),5,I);
        return;
    }
    if(id=="CTL-14"){
        for(int j=1;j<=10;j++)orbit(140,75,12+9*j*x,5*j,1,2,0,j==10?B:H);
        return;
    }
    if(id=="CTL-15"){
        double a=20+240*x,b=128-106*y;for(int i=0;i<4;i++){double h=i%2?260:20,k=i<2?128:22,w=(i%2?x:1-x)*(i<2?1-y:y);line(h,k,a,b,M,1);dot(h,k,3+w*12,I);}dot(a,b,5,B);
        return;
    }
    if(id=="MOD-01"){
        grid();double a=68+144*y,b=128-106*x;line(20,115,56,60,I,2);line(56,60,a,b,B,2);line(a,b,224,98,B,2);line(224,98,260,32,I,2);dot(56,60,3,I);dot(a,b,5,R);dot(224,98,3,I);
        return;
    }
    if(id=="MOD-02"){
        for(int i=0;i<18;i++)orbit(140,75,42+i*3,32+i,1,2,x*2.7+.02*i,i==17?B:H);
        return;
    }
    if(id=="MOD-03"){
        for(int j=0;j<6;j++){glyph(j,32,25+20*j,I,12);for(int i=0;i<6;i++){double a=65+31*i,b=25+20*j;ring(a,b,5,M,1);if((i*3+j)%7==1)dot(a,b,3,I);if(v==j*6+i+1){dot(a,b,6,B);line(45,b,a,b,B,1);line(a,b,a,10,B,1);}}}
        return;
    }
    if(id=="MOD-04"){
        grid();double last=75;for(int i=0;i<48;i++){double a=120-88*noise(floor(i/v)+2);line(20+i*5,last,20+i*5,a,I,1);box(20+i*5,a,5,2,B);last=a;}
        return;
    }
    if(id=="MOD-05"){
        grid();double last=75;for(int i=0;i<120;i++){double a=clip(last+(noise(i)-.5)*x*32,23,126);line(20+i*2,last,22+i*2,a,i<60?M:B,1.6);last=a;}
        return;
    }
    if(id=="MOD-06"){
        grid();double a=24+110*x;line(20,126,a,25,B,2);line(a,25,156,76,I,2);line(156,76,210,76,I,2);line(210,76,260,126,I,2);dot(a,25,4,B);dot(156,76,3,I);dot(210,76,3,I);
        return;
    }
    if(id=="MOD-07"){
        grid();double last=107;for(int i=0;i<240;i++){double h=i%60<30?35:107,a=last+(h-last)/(1+33*x);box(20+i,h,1,2,H);line(20+i,last,21+i,a,B,2);last=a;}
        return;
    }
    if(id=="MOD-08"){
        for(int j=0;j<4;j++){double last=30+j*30;for(int i=0;i<240;i++){double u=frac(i*v/240),a=30+j*30+11*(j==0?sin(tau*u):j==1?4*abs(u-.5)-1:j==2?u<.5?1:-1:2*u-1);line(20+i,last,21+i,a,j==1?B:I,1.4);last=a;}}
        return;
    }
    if(id=="MOD-09"){
        for(int j=-1;j<=1;j+=2){double a=75+j*31*x;line(24,75,122,a,I,2);dot(122,a,4,I);for(int i=-1;i<=1;i+=2){double b=a+i*23*x;line(122,a,250,b,j==1?M:B,1.5);dot(250,b,3,B);}}dot(24,75,4,I);
        return;
    }
    if(id=="MOD-10"){
        field();for(int i=0;i<360;i++){double a=i*tau/360,b=(i+1)*tau/360,r=46+15*x*sin(4*a),s=46+15*x*sin(4*b);line(140+r*cos(a),75+r*sin(a),140+s*cos(b),75+s*sin(b),B,2);}
        return;
    }
    if(id=="MOD-11"){
        line(30,40,250,40,I,1);line(215,40,215,65,M,1);line(215,65,58,65,B,1+3*x);line(58,65,58,40,M,1);dot(58,40,4,I);dot(215,40,4,I);for(int i=0;i<12;i++)box(25+i*20,129,8,-49*pow(x,i),i?B:I);
        return;
    }
    if(id=="MOD-12"){
        grid();line(20,128,260,22,H,1);double last=128;for(int i=1;i<=240;i++){double a=128-106*pow(i/240.,pow(5,v/100));line(19+i,last,20+i,a,B,2);last=a;}
        return;
    }
    if(id=="MOD-13"){
        for(int i=0;i<240;i++){double a=exp(-(i%60)*.065);box(20+i,42,1,a*26*sin(i*2.),I);box(20+i,83+42*a*x,1,2,B);}line(20,83,260,83,H,1);
        return;
    }
    if(id=="MOD-14"){
        grid();line(20,128,260,22,H,1);for(int i=0;i<v;i++){double a=128-106*i/(v-1);box(20+240*i/v,a,240/v,2,B);if(i)line(20+240*i/v,a,20+240*i/v,a+106/(v-1),I,1);}
        return;
    }
    if(id=="MOD-15"){
        for(int j=-4;j<=4;j++){double last=75;for(int i=1;i<=120;i++){double a=75+13*j*x*(1-cos(pi*i/120))/2;line(18+i*2,last,20+i*2,a,j==3?B:M,1.4);last=a;}dot(260,last,3,j==3?B:I);}dot(20,75,4,I);
        return;
    }
    if(id=="MTR-01"){
        for(int j=0;j<6;j++){glyph(j,40+j*40,137,I,10);double h=clip(x*(.62+noise(j)*.58),0,1);for(int i=0;i<21;i++)box(29+j*40,121-i*5,22,4,i>=21*h?S:i>18?R:j==2?B:I);box(29+j*40,115-100*h,22,2,B);}
        return;
    }
    if(id=="MTR-02"){
        grid();double last=73;for(int i=0;i<240;i++){double a=70+21*sin(i*.08)+46*(noise(i)-.5),b=last+(a-last)/v;line(20+i,105,20+i,a,H,1);line(20+i,last,21+i,b,B,2);last=b;}
        return;
    }
    if(id=="MTR-03"){
        field();for(int i=0;i<12;i++)orbit(90+100*x,75,22+i*2,36+i*1.5,1,1,pi*x,i==11?B:H);label("L",36,75,I);label("R",244,75,I);
        return;
    }
    if(id=="MTR-04"){
        line(20,23,260,23,I,1);for(int i=0;i<60;i++){double a=clip(energy(i/60.)+.23*noise(i)-x,0,1);box(20+i*4,24,3,100*a,i%10?M:B);}line(20,128-x*100,260,128-x*100,R,1);
        return;
    }
    if(id=="MTR-05"){
        for(int i=0;i<48;i++){double a=74*energy(i/48.)*(.6+.4*noise(i));box(20+5*i,128,4,-a,H);box(20+5*i,123-a-33*x*noise(i+12),4,2,B);}
        return;
    }
    if(id=="MTR-06"){
        for(int i=0;i<36;i++)box(32,127-3*i,130,2,i<36*x?i>32?R:I:S);line(172,22,172,128-106*x,B,2);number(-v,206,75,B);label("dB",233,75,M);
        return;
    }
    if(id=="MTR-07"){
        double count=0;for(int i=0;i<72;i++){double h=24+noise(i)*89*x;if(h>86)count++;box(20+i*3.3,129,2,-h,h>86?R:M);}line(20,43,260,43,I,1);number(count,140,10,B);
        return;
    }
    if(id=="MTR-08"){
        double sum=0,peak=0;for(int i=0;i<120;i++){double a=.21+.12*noise(i)+x*.65*pow(noise(i+1),7);sum+=a*a;if(a>peak)peak=a;box(20+i*2,129,2,-a*108,H);}line(20,129-108*sqrt(sum/120),260,129-108*sqrt(sum/120),B,2);line(20,129-108*peak,260,129-108*peak,I,1);
        return;
    }
    if(id=="MTR-09"){
        field();orbit(140,75,50,50,1,1,x*pi,M);for(int i=0;i<11;i++)dot(235,125-10*i,3,i==round(10*x)?x>.5?R:B:H);
        return;
    }
    if(id=="MTR-10"){
        grid();for(int i=0;i<120;i++){double a=energy(i/120.)+.14*noise(i);box(20+2*i,108,2,-83*a,a>x?B:H);if(a>x)box(20+2*i,120,2,7,I);}line(20,108-83*x,260,108-83*x,R,1);
        return;
    }
    if(id=="MTR-11"){
        for(int j=0;j<6;j++){glyph(j,16,24+j*20,I,11);for(int i=0;i<32;i++)box(32+i*7,20+j*20,5,9,noise(32*j+i)<x?j==2?B:I:S);}
        return;
    }
    if(id=="MTR-12"){
        for(int i=0;i<32;i++)box(26+i%8*30,24+floor(i/8.)*28,22,18,i<v?i==v-1?B:I:S);
        return;
    }
    if(id=="MTR-13"){
        for(int i=0;i<240;i++)line(20+i,73+45*audio(i/240.),21+i,73+45*audio((i+1)/240.),I,1);box(55,20,170,3,B);head(55+170*x);glyph(3,140,133,I,14);
        return;
    }
    if(id=="MTR-14"){
        grid();for(int i=0;i<12;i++){double a=25+i*19;line(a,33,a,62,I,2);line(a,62,a+i*v/24,88,H,1);line(a+i*v/24,88,a+i*v/24,117,B,2);}
        return;
    }
    if(id=="MTR-15"){
        for(int i=0;i<3;i++){double r=36+10*i;ring(140,75,r,S,5);arc(140,75,r,-pi/2,tau*x*(1-.12*i),i?I:x>.9?R:B,5);}number(v,140,75,I);
        return;
    }
    if(id=="NOT-01"){
        for(int i=0;i<12;i++){double a=40+40*(i%6),b=i<6?45:105;glyph(i,a,b,i==v-1?B:I,i==v-1?25:17);if(i==v-1)box(a-14,b+19,28,2,B);}
        return;
    }
    if(id=="NOT-02"){
        grid();for(int i=0;i<4;i++){glyph(i,31,31+i*30,I,14);glyph(i,67,31+i*30,i==2?B:I,14);box(78,28+i*30,i==2?22*v:22*(i+1),6,i==2?B:M);}dot(78+22*v,91,4,R);
        return;
    }
    if(id=="NOT-03"){
        for(int j=0;j<3;j++){glyph(0,40,36+j*40,I,17);box(57,34+j*40,v*(6+9*j),4,j==1?B:M);line(57+v*(6+9*j),27+j*40,57+v*(6+9*j),45+j*40,I,1);}
        return;
    }
    if(id=="NOT-04"){
        double a=30+168*x;line(20,65,a,23,B,2);line(a,23,260,23,I,2);dot(a,23,4,B);line(20,87,260-a+20,87,I,2);line(280-a,87,260,129,B,2);dot(280-a,87,4,B);
        return;
    }
    if(id=="NOT-05"){
        for(int j=0;j<v;j++)for(int i=0;i<6;i++)glyph((i+3*j)%12,35+i*42,24+20*j,j==v-1?B:I,12);
        return;
    }
    if(id=="NOT-06"){
        for(int i=0;i<240;i++){double a=i*.062;line(20+i,75-49*x*sin(a),21+i,75-49*x*sin(a+.062),i<130?I:B,2+9*abs(cos(a)));}
        return;
    }
    if(id=="NOT-07"){
        for(int i=0;i<3;i++){double h=75-8*v;line(40,75,140,h,H,1);line(140,h,240,75,H,1);glyph(i,i*100+40,i==1?h:75,i==1?B:I,18);}number(v,140,12,B);
        return;
    }
    if(id=="NOT-08"){
        glyph(1,29,75,I,14);for(int j=0;j<2;j++){double h=40+70*j;line(50,75,114,h,j==v?B:H,2);for(int i=0;i<4;i++)glyph(i+j*3,122+i*42,h,j==v?B:H,15);}
        return;
    }
    if(id=="NOT-09"){
        for(int j=0;j<3;j++){double k=1+floor((v-1)*(j+1)/3);for(int i=0;i<k;i++)glyph(2,20+240*(i+.5)/k,34+41*j,j==2?B:I,10);}
        return;
    }
    if(id=="NOT-10"){
        for(int i=0;i<4;i++){double a=i%2?247:33,b=i<2?31:119;ring(a,b,12,H,1);dot(a,b,3,I);}for(int i=0;i<=100;i++)dot(33+2.14*i,75+38*sin(i*.0628),1,H);glyph(2,33+214*x,75+38*sin(tau*x),B,17);
        return;
    }
    if(id=="NOT-11"){
        line(38,109,238,109,H,1);for(int i=0;i<6;i++){glyph(i,38+i*40,62,i==v-1?B:M,i==v-1?26:14);dot(38+i*40,109,3,i==v-1?B:M);}
        return;
    }
    if(id=="NOT-12"){
        glyph(2,140,20,I,15);for(int j=0;j<3;j++){double a=60+j*80;line(140,30,a,67,j==floor((v-1)/2)?B:H,1.5);glyph(j,a,67,I,13);for(int i=0;i<2;i++){double h=a-20+40*i,k=2*j+i;line(a,76,h,109,k==v-1?B:H,1.5);glyph(k,h,119,k==v-1?B:I,14);}}
        return;
    }
    if(id=="NOT-13"){
        for(int i=0;i<24;i++)glyph(floor(noise(v*24+i)*12),34+i%8*30,36+floor(i/8.)*40,i%5?I:B,15);
        return;
    }
    if(id=="NOT-14"){
        grid();for(int j=0;j<4;j++)for(int i=0;i<16;i++)if(i%3==j||j==3)glyph(i+j,27+15*i,33+j*28,i==v-1?B:I,11);head(27+15*(v-1));
        return;
    }
    if(id=="NOT-15"){
        for(int i=0;i<7;i++){double a=140+(i-3)*(14+21*x),b=75+35*sin(i*2.);line(a,75,a,b,H,1);glyph(i,a,b,i==2?B:I,17+noise(i)*12);}line(18,75,262,75,M,1);
        return;
    }
    if(id=="mixer"){
        for(int i=0;i<3;i++){double a=92+48*i;line(a,21,a,129,v?B:I,4);box(a-18,i==0?84:i==1?39:63,36,15,v?B:I);}
        return;
    }
    if(id=="sequencer"){
        for(int i=0;i<4;i++){double a=71+36*i;box(a,60,27,30,v?B:I);if(i%2)box(a+4,64,19,22,P);}
        return;
    }
    if(id=="generator"){
        dot(86,75,12,v?B:I);dot(140,42,12,v?B:I);dot(140,108,12,v?B:I);ring(194,75,10,v?B:I,4);
        return;
    }
    if(id=="rhythm"){
        for(int i=0;i<8;i++)dot(140+48*sin(tau*i/8),75-48*cos(tau*i/8),i%3?5:11,v?B:I);
        return;
    }
    if(id=="envelope"){
        grid();double a=24+110*x;line(20,126,a,25,B,2);line(a,25,156,76,I,2);line(156,76,210,76,I,2);line(210,76,260,126,I,2);dot(a,25,4,B);dot(156,76,3,I);dot(210,76,3,I);
        return;
    }
    if(id=="tuning"){
        for(int i=0;i<3;i++){double a=60+80*i;line(a,24,a,108,H,1);box(a-10,i==2?106-82*x:91-15*i,20,5,i==2?B:I);label(i==0?"Drift":i==1?"Overtone":"Fine",a,128,I);}
        return;
    }
    if(id=="lower"){
        line(12,101,20+40*x,44,B,2);line(20+40*x,44,75,68,I,2);line(75,68,95,68,I,2);line(95,68,113,101,I,2);for(int i=0;i<3;i++){line(126+13*i,47,126+13*i,102,M,1);box(122+13*i,60+13*i,9,4,I);}for(int i=0;i<4;i++)glyph(i,185+i*22,75,i==2?B:I,14);
        return;
    }
    if(id=="signature"){
        for(int i=0;i<5;i++)ring(140,75,49+4*i,H,1);dot(140,75,22*x,B);for(int i=0;i<360;i++){double a=i*tau/360,b=(i+1)*tau/360,r=38+6*x*sin(7*a),s=38+6*x*sin(7*b);line(140+r*cos(a),75+r*sin(a),140+s*cos(b),75+s*sin(b),B,2);}
        return;
    }
    if(id=="interference"){
        ring(140,75,45,B,1);for(int i=0;i<600*x;i++){double a=i*tau/600,r=45+x*(19*(noise(i+floor(time*13))-.5)+9*sin(a*5+time*x*6));dot(140+r*cos(a),75+r*sin(a),.8,I);}
        return;
    }
    if(id=="highlight"){
        for(int i=0;i<8;i++){box(20+30*i,36,29,75,i);if(i==v-1)box(20+30*i,116,29,4,B);}
        return;
    }
    if(id=="gain-strip"){
        for(int i=0;i<7;i++){double a=23+i*34,h=100*(i==2?x:.2+.7*noise(i));box(a,124,27,-105,S);box(a,124,27,-h,i==2?B:H);box(a-2,123-h,31,2,i==2?R:I);number(i+1,a+13,137,I);}
        return;
    }
    if(id=="level-rings"){
        for(int i=0;i<7;i++){ring(140,75,17+i*7,S,3);arc(140,75,17+i*7,-pi/2,tau*(i==6?x:.3+.6*noise(i)),i==6?R:i%2?I:B,3);}
        return;
    }
    if(id=="lane-score"){
        for(int i=0;i<6;i++){glyph(i,19,25+i*20,I,11);box(33,22+i*20,(i==2?v:2+i*2)*14,6,i==2?B:H);}dot(33+v*14,65,4,R);
        return;
    }
    if(id=="lane-motion"){
        grid();for(int i=0;i<12;i++)box(20+218*frac(i/12.+x),73+32*sin(i*.88),i%3?11:22,7,i%3?I:B);
        return;
    }
    if(id=="lane-commands"){
        choices("Copy","Undo","Redo",v);
        return;
    }
    if(id=="generator-actions"){
        choices("Keep","Make","Answer",v);
        return;
    }
    if(id=="generator-lanes"){
        for(int i=0;i<6;i++){double a=33+i*39,h=i==2?v:6+i;number(i+1,a+9,17,I);box(a,127,18,-6*h,i==2?B:H);number(h,a+9,115-6*h,I);}
        return;
    }
    if(id=="generator-shapes"){
        for(int i=0;i<32;i++)dot(18+7.8*i,75+x*sin(i*23.4)*58,i%3+2,i%5?I:B);
        return;
    }
    if(id=="rhythm-bands"){
        for(int j=0;j<3;j++)for(int i=0;i<16;i++)box(20+i*15,28+36*j,12,22,(i*(5+j*2))%16<x*16?j==1?B:I:S);
        return;
    }
    if(id=="rhythm-rows"){
        for(int j=0;j<3;j++){number(j+1,15,39+36*j,I);for(int i=0;i<16;i++)box(30+i*15,28+36*j,12,22,(i*(5+j*2))%16<5?j==v-1?B:I:S);}
        return;
    }
    if(id=="pulse-ring"){
        for(int i=0;i<29;i++){double a=tau*i/29;dot(140+59*sin(a),75-59*cos(a),frac(i*v/29)<v/29?5:2,i?B:R);}number(v,140,75,I);
        return;
    }
    if(id=="layer-strip"){
        for(int j=0;j<6;j++){double a=30+j*44;ring(a,68,17,j==v-1?B:I,1);dot(a,68,j*2,j==v-1?B:I);number(j+1,a,103,I);if(j==v-1)box(a-16,118,32,3,B);}
        return;
    }
    if(id=="sound-parameters"){
        for(int i=0;i<8;i++){double h=105*(i==3?x:.5+.33*sin(i*3.8));box(20+i*30,124,24,-h,i==3?B:H);box(20+i*30,123-h,24,2,I);}
        return;
    }
    if(id=="voice-kind"){
        box(20,50,118,50,v==1?B:S);box(142,50,118,50,v==2?B:S);label("Grain cloud",79,75,v==1?P:I);label("Spectral blur",201,75,v==2?P:I);
        return;
    }
    if(id=="switches"){
        choices("Off","Latch","Loop",v);
        return;
    }
    if(id=="harmony"){
        choices("Major","Minor","Chromatic",v);
        return;
    }
    if(id=="rhythm-settings"){
        for(int i=0;i<29;i++){double a=tau*(i+v)/29;dot(140+59*sin(a),75-59*cos(a),frac(i*14./29)<14./29?5:2,B);}number(v,140,75,I);
        return;
    }
    if(id=="graphic-score"){
        grid();for(int i=0;i<4;i++){glyph(i,31,31+i*30,I,14);glyph(i,67,31+i*30,i==2?B:I,14);box(78,28+i*30,i==2?22*v:22*(i+1),6,i==2?B:M);}dot(78+22*v,91,4,R);
        return;
    }
    if(id=="spectral-ridge"){
        for(int j=0;j<13;j++){double last=85+j*3;for(int i=0;i<=240;i++){double a=85+j*3.5-(44+j*2)*bell(i/240.,x+.07*sin((12-j)*.32),.077)-5*sin(i*.15+j*.4)-2*cos(i*.41+j);if(i)line(19+i,last,20+i,a,j==12?B:j<6?H:M,1.2);last=a;}}head(20+240*x);
        return;
    }
    if(id=="persistence"){
        field();for(int j=0;j<v;j++)orbit(140,75,58,43,1,1,.65+(v-j-1)*.063,j==v-1?B:j<v/2?S:H);
        return;
    }
    if(id=="xy-cross"){
        grid();double a=20+240*x,b=128-106*y;line(a,18,a,b-5,B,1);line(a,b+5,a,132,B,1);line(14,b,a-5,b,B,1);line(a+5,b,266,b,B,1);ring(a,b,4,R,1.6);
        return;
    }
    if(id=="heads"){
        grid();for(int j=0;j<2;j++){double a=j?1-frac(x*4):frac(x*3);for(int i=0;i<4-j;i++)box(20+60*i,41+j*55,54,10,H);double h=20+a*(240-60*j);line(h,20+j*55,h,72+j*55,j?B:R,2);label(j?"B":"A",h,14+j*55,I);}
        return;
    }
    if(id=="theme-editor"){
        for(int i=0;i<8;i++){box(20+30*i,36,29,75,i);if(i==v-1)box(20+30*i,116,29,4,B);}
        return;
    }
    if(id=="palettes"){
        for(int i=0;i<8;i++){box(20+30*i,36,29,75,i);if(i==v-1)box(20+30*i,116,29,4,B);}
        return;
    }
    if(id=="lane-setup"){
        for(int i=0;i<4;i++){box(20+60*i,50,58,50,i+1==v?B:S);label(i==0?"1/4":i==1?"1/8":i==2?"1/16":"1/32",49+60*i,75,i+1==v?P:I);}
        return;
    }
    if(id=="generation"){
        grid();for(int i=0;i<20*x;i++)box(20+i*12,74+round(3*sin(i*.84))*12,10,7,i%4?I:B);
        return;
    }
    if(id=="mix-commands"){
        choices("Hear","Undo","Restore",v);
        return;
    }
    if(id=="rhythm-commands"){
        choices("Clear","Undo","Redo",v);
        return;
    }
    if(id=="audition"){
        grid();for(int i=0;i<240;i++)line(20+i,75+46*sin(i*tau*v/240+time),21+i,75+46*sin((i+1)*tau*v/240+time),B,1.8);
        return;
    }
}
#ifndef SEMAFORMS_GEOMETRY_ONLY
using Colours=std::array<juce::Colour,8>;
inline Colours paperColours(){
    return {juce::Colour(0xfff5f5f7u),juce::Colour(0xff171816u),juce::Colour(0xff696b68u),juce::Colour(0xffc5c6c1u),
            juce::Colour(0xffe6e7e2u),juce::Colour(0xff193affu),juce::Colour(0xfffe14aeu),juce::Colour(0xff000000u)};
}
inline Colours nightColours(){
    return {juce::Colour(0xff101110u),juce::Colour(0xffeeefe9u),juce::Colour(0xffabaea7u),juce::Colour(0xff41433fu),
            juce::Colour(0xff252725u),juce::Colour(0xffd2fa22u),juce::Colour(0xfffe14aeu),juce::Colour(0xff000000u)};
}
struct JuceSurface {
    juce::Graphics& g;
    const Colours& colours;
    void rect(float a,float b,float w,float h,int col){ g.setColour(colours[col]);g.fillRect(a,b,w,h); }
    void segment(float a,float b,float d,float e,int col,float w){ g.setColour(colours[col]);g.drawLine(a,b,d,e,w); }
    void disc(float a,float b,float r,int col){ g.setColour(colours[col]);g.fillEllipse(a-r,b-r,2*r,2*r); }
    void text(const juce::String& s,float a,float b,int col){
        g.setColour(colours[col]);g.setFont(11.f);
        g.drawText(s,juce::Rectangle<float>(a-55,b-8,110,16),juce::Justification::centred,false);
    }
    void num(double n,float a,float b,int col){ text(juce::String(int(std::round(n))),a,b,col); }
};
class Element final : public juce::Component, private juce::Timer {
public:
    explicit Element(std::string_view id) : item(findEntry(id)) {
        jassert(item!=nullptr);
        setWantsKeyboardFocus(true);
        if (!item) return;
        setName(item->name);
        setValues(item->steps()==1?0:0.36,0.75);
        if(id=="interference"||id=="audition")startTimerHz(30);
    }
    std::function<void(double,double)> onChange;
    std::function<void(bool)> onGesture;
    const Entry* definition() const { return item; }
    double getXValue() const { return x; }
    double getYValue() const { return y; }
    void setPalette(const Colours& colours){ palette=colours;
        for(auto& colour:palette)
            if(colour.getRed()==255 && colour.getGreen()==255 && colour.getBlue()==255)
                colour=juce::Colour(245,245,247,colour.getAlpha());
        repaint(); }
    void setValues(double a,double b=0.75) {
        if(!item||!std::isfinite(a)||!std::isfinite(b))return;
        x=item->snap(a);y=std::clamp(b,0.,1.);
        if(is("CTL-05") && x>y)std::swap(x,y);
        setDescription(juce::String(item->parameter)+" "+juce::String(int(item->value(x)))+item->units+
            (hasSecond()?juce::String(" ")+item->secondary+" "+juce::String(int(std::round(y*100)))+"%":juce::String()));
        repaint();
    }
    void paint(juce::Graphics& g) override {
        g.fillAll(palette[0]);
        if(!item||scale()<=0)return;
        if(hasKeyboardFocus(false)){g.setColour(palette[6]);g.drawRect(getLocalBounds(),2);}
        juce::Graphics::ScopedSaveState save(g);
        const auto s=scale();
        g.addTransform(juce::AffineTransform::scale(s).translated(getWidth()*.5f-140*s,getHeight()*.5f-75*s));
        JuceSurface surface{g,palette};
        drawElement(surface,*item,x,y,juce::Time::getMillisecondCounterHiRes()*.001);
    }
    void mouseDown(const juce::MouseEvent& e) override {
        if(!item||scale()<=0)return;
        grabKeyboardFocus();dragging=true;oldX=x;oldY=y;
        auto p=point(e);
        second=is("CTL-05")?p.x>(x+y)*.5:is("CTL-10")&&std::hypot(p.x*240-120,p.y*106-53)<45;
        if(onGesture)onGesture(true);
        if(item->steps()==1)change(1-x,y);else mouseDrag(e);
    }
    void mouseDrag(const juce::MouseEvent& e) override {
        if(!dragging||scale()<=0||item->steps()==1)return;
        auto p=point(e);
        if(is("CTL-05"))change(second?x:std::min(double(p.x),y),second?std::max(double(p.x),x):y);
        else if(is("CTL-10")){
            auto a=std::atan2(p.x*240-120,p.y*106-53)/6.28318530718;
            if(a<0)a+=1;
            change(second?x:a,second?a:y);
        } else if(is("MOD-01"))change(p.y,(p.x*240-48)/144);
        else if(is("MOD-03"))change((std::clamp(int((1-p.y)*6),0,5)*6+std::clamp(int((240*p.x-29)/31),0,5))/35.,y);
        else if(is("CTL-04")||is("CTL-07"))change(is("CTL-04")?p.y:1-p.y,y);
        else if(is("CTL-13"))change(std::atan2(std::max(0.,p.y*106.+45.-53.),120.-p.x*240.)/3.14159265359,y);
        else if(is("CTL-03")){
            double a=std::atan2(53.-106.*p.y,p.x*240.-120.)/3.14159265359;
            change(std::fmod(a+1.25,2.)/1.5,y);
        }
        else if(is("NOT-01"))change(((p.y<=.5f?6:0)+std::round(std::clamp((p.x*240.-20.)/200.,0.,1.)*5))/11.,y);
        else if(is("MTR-12"))change((std::clamp(int((109.-106.*p.y)/28.),0,3)*8+std::round(std::clamp((p.x*240.-6.)/210.,0.,1.)*7)+1)/32.,y);
        else change(p.x,hasSecond()?p.y:y);
    }
    void mouseUp(const juce::MouseEvent&) override { finish(); }
    bool keyPressed(const juce::KeyPress& key) override {
        if(!item)return false;
        int k=key.getKeyCode();
        if(k==juce::KeyPress::escapeKey&&dragging){change(oldX,oldY);finish();return true;}
        bool up=k==juce::KeyPress::upKey,down=k==juce::KeyPress::downKey;
        bool left=k==juce::KeyPress::leftKey,right=k==juce::KeyPress::rightKey;
        if(!up&&!down&&!left&&!right&&k!=juce::KeyPress::spaceKey)return false;
        if(onGesture)onGesture(true);
        if(k==juce::KeyPress::spaceKey)change(1-x,y);
        else if(hasSecond()&&(is("MOD-01")?(left||right):(up||down)))change(x,y+((up||right)?.01:-.01));
        else change(x+((up||right)?1.:-1.)/item->steps(),y);
        if(onGesture)onGesture(false);
        return true;
    }
    void focusGained(FocusChangeType) override { repaint(); }
    void focusLost(FocusChangeType) override { finish();repaint(); }
private:
    const Entry* item;
    Colours palette=paperColours();
    bool dragging=false,second=false;
    double x=0,y=0,oldX=0,oldY=0;
    bool is(std::string_view id)const{return item&&id==item->id;}
    bool hasSecond()const{return item&&*item->secondary;}
    float scale()const{return std::min(getWidth()/280.f,getHeight()/150.f);}
    juce::Point<float> point(const juce::MouseEvent& e)const{
        return {.5f+(e.position.x-getWidth()*.5f)/(scale()*240),.5f-(e.position.y-getHeight()*.5f)/(scale()*106)};
    }
    void change(double a,double b){setValues(a,b);if(onChange)onChange(x,y);}
    void finish(){if(dragging){dragging=false;if(onGesture)onGesture(false);}}
    void timerCallback() override { if(isShowing())repaint(); }
};
#endif
} // namespace semaforms
