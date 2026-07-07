import React, { useState } from 'react';
import ReactECharts from 'echarts-for-react';
import * as echarts from 'echarts';

const funnelDataByUser: any = {
    'Sara R': [100, 80, 60, 40, 20],
    'Bruto': [90, 70, 55, 35, 15],
    'John D': [120, 100, 75, 50, 30],
    'Alice M': [110, 85, 65, 45, 25],
    'Bob K': [95, 78, 58, 38, 18],
};

const barDataByUser: any = {
    'Sara R': [65, 80, 45, 72, 88, 55],
    'Bruto': [50, 60, 40, 55, 70, 45],
    'John D': [80, 90, 60, 85, 95, 75],
    'Alice M': [70, 75, 50, 65, 80, 60],
    'Bob K': [60, 68, 48, 62, 78, 58],
};


const Dashboard: React.FC = () => {
    const [funnelUser, setFunnelUser] = useState('Sara R');
    const [barUser, setBarUser] = useState('Sara R');
    const [barCandidate, setBarCandidate] = useState('Candidate');
    const userOptions = ['Bruto', 'John D', 'Alice M', 'Bob K'];
    const candidateOptions = ['Candidate', 'Internal', 'External', 'Referral'];

    const barData = barDataByUser[barUser];

    const funnelValues = funnelDataByUser[funnelUser];

    const maxValue = 100;
    const categories = ['Sourcing', 'Screening', 'Interview', 'Selection', 'Offer', 'Hired'];
    const fixedFunnelData = [
        { value: 100, name: 'Sourcing', itemStyle: { color: '#1a56db' } },
        { value: 80, name: 'Screening', itemStyle: { color: '#38bdf8' } },
        { value: 60, name: 'Interview', itemStyle: { color: '#22c55e' } },
        { value: 40, name: 'Offer', itemStyle: { color: '#facc15' } },
        { value: 20, name: 'Onboard', itemStyle: { color: '#f97316' } },
    ];

    const funnelOption = {
        tooltip: {
            trigger: 'item',
            formatter: (params: any) => `${params.name}<br/>Value: ${params.value}`,
        },
        series: [
            {
                type: 'funnel',
                left: '0%',
                top: '10%',
                bottom: '2%',
                width: '100%',
                minSize: '0%',
                maxSize: '100%',
                sort: 'descending',
                funnelAlign: 'center',
                gap: 2,
                label: {
                    show: true,
                    position: 'inside',
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: 11,
                    lineHeight: 18,
                    formatter: (params: any) => {
                        return `${params.name}\n${params.data.actualValue}`;
                    },
                },
                itemStyle: {
                    borderWidth: 2,
                    borderColor: '#fff',
                },
                emphasis: {
                    label: {
                        fontSize: 12,
                    },
                },
                data: fixedFunnelData.map((item, index) => ({
                    ...item,
                    actualValue: funnelValues[index],
                })),
            },
        ],
    };


    const topColors = [
        ['#52d49a', '#a8f0ce'],   // Sourcing  — light mint green
        ['#45c8ec', '#90e4f8'],   // Screening — light sky cyan
        ['#f0e964', '#fffcc6'],   // Interview — light pale yellow
        ['#eca888', '#f8ccb8'],   // Selection — light peach
        ['#7098f0', '#aac0ff'],   // Offer     — light cornflower blue
        ['#a878e8', '#ccaaff'],   // Hired     — light lavender
    ];

    // Glass tube colours
    const glassBodyColor = 'rgba(190, 225, 245, 0.15)';
    const glassCapColor = 'rgba(210, 232, 247, 0.49)';

    const renderCylinder = (params: any, api: any) => {
        const categoryIndex = api.value(0);
        const value = api.value(1);
        const isGlass = api.value(2) === 1;
        const displayValue = isGlass ? maxValue : value;

        const coords = api.coord([categoryIndex, displayValue]);
        const baseCoords = api.coord([categoryIndex, 0]);

        const barWidth = api.size([1, 0])[0] * 0.52;
        const rx = barWidth / 2;
        const ry = rx * 0.28;

        const x = coords[0];
        const topY = coords[1];
        const bottomY = baseCoords[1];
        const height = bottomY - topY;

        const colors = topColors[categoryIndex];

        const bodyFill = isGlass
            ? glassBodyColor
            : new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                { offset: 0, color: colors[1] },
                { offset: 0.35, color: colors[0] },
                { offset: 0.65, color: colors[0] },
                { offset: 1, color: colors[1] },
            ]);

        const ellipseFill = isGlass
            ? glassCapColor
            : new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                { offset: 0, color: colors[1] },
                { offset: 0.5, color: colors[0] },
                { offset: 1, color: colors[1] },
            ]);

        return {
            type: 'group',
            children: [
                // Cylinder body
                {
                    type: 'rect',
                    shape: { x: x - rx, y: topY, width: barWidth, height: height },
                    style: {
                        fill: bodyFill,
                        opacity: 1,
                    },
                    z2: isGlass ? 1 : 2,
                },
                // Bottom ellipse
                {
                    type: 'ellipse',
                    shape: { cx: x, cy: bottomY, rx, ry },
                    style: {
                        fill: ellipseFill,
                        opacity: isGlass ? 0.75 : 1,
                    },
                    z2: isGlass ? 1 : 2,
                },

                {
                    type: 'ellipse',
                    shape: { cx: x, cy: topY, rx, ry },
                    style: {
                        fill: ellipseFill,
                        opacity: 1,
                    },
                    z2: isGlass ? 3 : 3,
                },
                // Value label centered in filled bar
                ...(!isGlass
                    ? [{
                        type: 'text' as const,
                        style: {
                            text: String(value),
                            x,
                            y: topY + height / 2,
                            textAlign: 'center' as const,
                            textVerticalAlign: 'middle' as const,
                            fill: '#fff',
                            fontSize: 13,
                            fontWeight: 'bold' as const,
                        },
                        z2: 4,
                    }]
                    : []),
            ],
        };
    };

    const barOption = {
        tooltip: {
            trigger: 'axis',
            formatter: (params: any) => {
                const p = Array.isArray(params)
                    ? params.find((i: any) => i.seriesIndex === 1)
                    : params;
                if (!p) return '';
                return `${categories[p.value[0]]}<br/>Days: <b>${p.value[1]}</b>`;
            },
        },
        grid: {
            top: '6%',
            bottom: '16%',
            left: '10%',
            right: '4%',
        },
        xAxis: {
            type: 'category',
            data: categories,
            name: 'Stages',
            nameLocation: 'middle',
            nameGap: 36,
            axisLabel: {
                fontSize: 12,
                color: '#555',
                interval: 0,
            },
            axisLine: { lineStyle: { color: '#e0e0e0' } },
            axisTick: { show: false },
        },
        yAxis: {
            type: 'value',
            name: 'Days',
            nameLocation: 'middle',
            nameGap: 44,
            max: maxValue,
            axisLabel: { fontSize: 12, color: '#555' },
            splitLine: { lineStyle: { color: '#f0f0f0', type: 'dashed' } },
            axisLine: { show: false },
            axisTick: { show: false },
        },
        series: [

            {
                type: 'custom',
                renderItem: renderCylinder,
                data: categories.map((_, i) => [i, maxValue, 1]),
                z: 1,
                silent: true,
            },

            {
                type: 'custom',
                renderItem: renderCylinder,
                data: categories.map((_, i) => [i, barData[i], 0]),
                z: 2,
            },
        ],
    };

    return (
        <div style={{ width: '100%' }}>
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>


                <div style={{
                    flex: 1,
                    minWidth: '320px',
                    background: '#fff',
                    borderRadius: '12px',
                    padding: '20px 24px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                    border: '1px solid #e2e8f0',
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <span style={{ fontWeight: 700, fontSize: '15px', color: '#1a1a2e' }}>
                            Recruitment Funnel
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <i className="pi pi-user-circle" style={{ fontSize: '18px', color: '#888' }} />
                            <select
                                value={funnelUser}
                                onChange={(e) => setFunnelUser(e.target.value)}
                                style={{
                                    border: '1px solid #e0e0e0',
                                    borderRadius: '20px',
                                    padding: '4px 28px 4px 10px',
                                    fontSize: '13px',
                                    color: '#444',
                                    background: '#fff',
                                    cursor: 'pointer',
                                    outline: 'none',
                                    appearance: 'auto',
                                    fontFamily: 'inherit',
                                }}
                            >
                                {userOptions.map((u) => (
                                    <option key={u} value={u}>{u}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <ReactECharts option={funnelOption} style={{ height: '340px', width: '100%' }} />
                </div>


                <div style={{
                    flex: 1,
                    minWidth: '320px',
                    background: '#fff',
                    borderRadius: '12px',
                    padding: '20px 24px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                    border: '1px solid #e2e8f0',
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <span style={{ fontWeight: 700, fontSize: '15px', color: '#1a1a2e' }}>
                            Average Days Per Stage
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <i className="pi pi-user-circle" style={{ fontSize: '18px', color: '#888' }} />
                            <select
                                value={barUser}
                                onChange={(e) => setBarUser(e.target.value)}
                                style={{
                                    border: '1px solid #e0e0e0',
                                    borderRadius: '20px',
                                    padding: '4px 28px 4px 10px',
                                    fontSize: '13px',
                                    color: '#444',
                                    background: '#fff',
                                    cursor: 'pointer',
                                    outline: 'none',
                                    appearance: 'auto',
                                    fontFamily: 'inherit',
                                }}
                            >
                                {userOptions.map((u) => (
                                    <option key={u} value={u}>{u}</option>
                                ))}
                            </select>
                            <select
                                value={barCandidate}
                                onChange={(e) => setBarCandidate(e.target.value)}
                                style={{
                                    border: '1px solid #e0e0e0',
                                    borderRadius: '20px',
                                    padding: '4px 28px 4px 10px',
                                    fontSize: '13px',
                                    color: '#444',
                                    background: '#fff',
                                    cursor: 'pointer',
                                    outline: 'none',
                                    appearance: 'auto',
                                    fontFamily: 'inherit',
                                }}
                            >
                                {candidateOptions.map((c) => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <ReactECharts option={barOption} style={{ height: '360px', width: '100%' }} />
                </div>

            </div>
        </div>
    );
};

export default Dashboard;