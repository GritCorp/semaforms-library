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
#include <juce_gui_basics/juce_gui_basics.h>

// JUCE source preview. Add to your editor, set bounds and assign onClick.
// semaforms::GlyphButton mixer { "Mixer", semaforms::GlyphButton::Symbol::Mixer };
// mixer.setPalette (semaforms::palette::ink, semaforms::palette::blue, semaforms::palette::red);
namespace semaforms
{
class GlyphButton final : public juce::Button
{
public:
    enum class Symbol { Mixer, Sequencer, Generator, Rhythm };
    GlyphButton (const juce::String& label, Symbol shape) : juce::Button (label), symbol (shape) {}

    void setPalette (juce::Colour text, juce::Colour selected, juce::Colour highlight)
    {
        auto normalise = [] (juce::Colour c) {
            if (c.getRed()==255 && c.getGreen()==255 && c.getBlue()==255)
                return juce::Colour (245, 245, 247, c.getAlpha());
            return c;
        };
        ink = normalise (text);
        active = normalise (selected);
        hot = normalise (highlight);
        repaint();
    }

    void paintButton (juce::Graphics& g, bool over, bool down) override
    {
        const auto scale = juce::jmin (getWidth() / 48.f, getHeight() / 40.f);
        if (scale <= 0.f) return;
        juce::Graphics::ScopedSaveState save (g);
        g.addTransform (juce::AffineTransform::scale (scale).translated (
            (getWidth() - 48.f * scale) / 2.f, (getHeight() - 40.f * scale) / 2.f));
        g.setColour (((over || down || hasKeyboardFocus (false)) ? hot : getToggleState() ? active : ink)
                     .withMultipliedAlpha (isEnabled() ? 1.f : .4f));
        auto dot = [&g] (float x, float y, float r) { g.fillEllipse (x-r, y-r, 2*r, 2*r); };
        switch (symbol)
        {
            case Symbol::Mixer:
                for (int i = 0; i < 3; ++i)
                {
                    float x = 8.f + 16.f * i;
                    g.drawLine (x, 2.f, x, 38.f, 1.5f);
                    g.fillRect (x - 6.f, i == 0 ? 23.f : i == 1 ? 8.f : 16.f, 12.f, 5.f);
                }
                break;
            case Symbol::Sequencer:
                for (int i = 0; i < 2; ++i)
                {
                    g.fillRect (1.f + 24.f*i, 15.f, 9.f, 10.f);
                    g.drawRect (13.f + 24.f*i, 15.f, 9.f, 10.f, 1.5f);
                }
                break;
            case Symbol::Generator:
                dot (6,20,4); dot (24,9,4); dot (24,31,4);
                g.drawEllipse (37.95f, 15.95f, 8.1f, 8.1f, 1.5f);
                break;
            case Symbol::Rhythm:
                dot (24,4,3.8f); dot (35.3f,8.7f,1.8f); dot (40,20,1.8f); dot (35.3f,31.3f,3.8f);
                dot (24,36,1.8f); dot (12.7f,31.3f,1.8f); dot (8,20,3.8f); dot (12.7f,8.7f,1.8f);
                break;
        }
    }

private:
    const Symbol symbol;
    juce::Colour ink { 0xff171816u }, active { 0xff193affu }, hot { 0xfffe14aeu };
};
}
