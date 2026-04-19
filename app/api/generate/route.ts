import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { evChargerType, panelAmperage, panelBreakerCapacity, distanceFromPanel, installLocation, budget } = await req.json();

    const prompt = `You are an expert in EV charging equipment installation and residential electrical code compliance (NEC, NFPA 70, and local amendments). Generate a comprehensive home EV charger setup guide with electrical code compliance documentation.

**Installation Parameters:**
- EV Charger Type: ${evChargerType || 'Level 2 (240V, 40A)'}
- Main Panel Amperage: ${panelAmperage || '200A'}
- Available Panel Capacity: ${panelBreakerCapacity || '40A available'}
- Distance from Panel: ${distanceFromPanel || '30 feet'}
- Install Location: ${installLocation || 'Garage (interior)'}
- Budget: ${budget || 'Mid-range ($800-1500)'}

Generate a detailed guide covering:

## 1. Code Compliance Overview
Electrical codes applicable to EV charger installation:
- NEC Article 625: Electric Vehicle Charging System Equipment
- NEC 210.17: Feeder requirements
- NEC 210.19: Branch circuit conductor sizing
- NEC 210.21: Receptacle ratings
- GFCI requirements (2020+ NEC 625.54)
- Surge protection recommendations
- Labeling requirements (NEC 110.21(B))

## 2. Panel Assessment
For a ${panelAmperage}A main panel with ${panelBreakerCapacity}A available:
- Load calculation methodology
- Does the panel have capacity for a Level 2 charger?
- Subpanel recommendation if capacity is insufficient
- Service upgrade considerations (if needed)

## 3. Circuit Design
Detailed circuit specifications:
- Wire gauge selection (accounting for ${distanceFromPanel}ft run)
- Conduit type and size (EMT, PVC, etc.)
- Breaker sizing (20A for 16A charger, 40A for 32A charger, 50A for 40A charger)
- GFCI breaker requirement
- Special considerations for ${evChargerType}

## 4. Wire Sizing Table
For ${distanceFromPanel} foot run:
- Copper wire gauge by circuit ampacity
- Aluminum wire gauge (if cost-saving alternative)
- Voltage drop calculation (must stay under 3% for branch circuits)
- Conduit fill calculations

## 5. Installation Procedure
Step-by-step guide:
1. Permitting process
2. Load calculation worksheet
3. Main panel modifications
4. Conduit installation
5. Wire pulling
6. Circuit breaker installation
7. EVSE mounting and connection
8. Testing and commissioning

## 6. Specific Code Requirements
For ${installLocation}:
- Outdoor vs indoor mounting requirements
- Clearances and workspace requirements (NEC 110.26)
- Wet location requirements
- Tamper-resistant receptacle requirements
- Disconnecting means requirements

## 7. Permit & Inspection Checklist
What to expect:
- Permit application documentation
- Required inspections (rough-in, final)
- Inspection criteria
- Utility interconnection notification

## 8. Cost Breakdown
Estimated costs:
- Materials (wire, conduit, breaker, EVSE)
- Labor (if using electrician)
- Permit fees
- Total installed cost range

## 9. Safety Warnings
Critical safety points:
- Only work on de-energized circuits
- Arc flash safety
- Connection verification
- Testing before energizing

Format with clear tables, numbered steps, code section references, and safety warnings prominently marked.`;

    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: 'You are an expert in EV charging equipment installation and NEC electrical code compliance.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      return NextResponse.json({ error: `DeepSeek API error: ${response.status}` }, { status: response.status });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || 'No response generated.';

    return NextResponse.json({ result: content });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}