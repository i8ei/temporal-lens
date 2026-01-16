import React, { useState, useEffect } from 'react';
import { Calendar, Moon, Sun, RotateCcw, Clock, ArrowLeft } from 'lucide-react';

const CelestialCalendar = () => {
  const [baseDate, setBaseDate] = useState(new Date());
  const [offsetDays, setOffsetDays] = useState(0);
  const [viewMode, setViewMode] = useState('celestial'); // 'celestial' or 'daily'
  const [selectedHour, setSelectedHour] = useState(new Date().getHours());
  const [selectedDayOfWeek, setSelectedDayOfWeek] = useState(new Date().getDay()); // 0=日曜, 6=土曜
  
  useEffect(() => {
    const timer = setInterval(() => {
      if (offsetDays === 0) {
        setBaseDate(new Date());
      }
    }, 60000);
    return () => clearInterval(timer);
  }, [offsetDays]);

  const currentDate = new Date(baseDate.getTime() + offsetDays * 24 * 60 * 60 * 1000);

  // 春分からの経過日数を計算（春分=0度、右側、反時計回り）
  const getEarthAngle = (date) => {
    const year = date.getFullYear();
    let springEquinox = new Date(year, 2, 20, 0, 0, 0);
    
    if (date < springEquinox) {
      springEquinox = new Date(year - 1, 2, 20, 0, 0, 0);
    }
    
    const daysSinceEquinox = (date - springEquinox) / (1000 * 60 * 60 * 24);
    const degrees = (daysSinceEquinox * 360 / 365.25) % 360;
    return degrees;
  };

  // 月齢を計算（より正確に）
  const getMoonPhase = (date) => {
    const SYNODIC = 29.53059;
    const refDate = new Date(Date.UTC(2000, 0, 6, 18, 14, 0));
    const phaseDays = (date - refDate) / (1000 * 60 * 60 * 24);
    const phase = ((phaseDays % SYNODIC) / SYNODIC + 1) % 1;
    
    let phaseName = '';
    if (phase < 0.03 || phase > 0.97) phaseName = '新月';
    else if (phase < 0.22) phaseName = '三日月';
    else if (phase < 0.28) phaseName = '上弦';
    else if (phase < 0.47) phaseName = '十三夜';
    else if (phase < 0.53) phaseName = '満月';
    else if (phase < 0.72) phaseName = '寝待月';
    else if (phase < 0.78) phaseName = '下弦';
    else phaseName = '有明月';
    
    return {
      age: phase * SYNODIC,
      phase: phase,
      angle: phase * 360,
      name: phaseName
    };
  };

  // 二十四節気
  const getSolarTerm = (earthAngle) => {
    const solarTerms = [
      "春分","清明","穀雨","立夏","小満","芒種",
      "夏至","小暑","大暑","立秋","処暑","白露",
      "秋分","寒露","霜降","立冬","小雪","大雪",
      "冬至","小寒","大寒","立春","雨水","啓蟄"
    ];
    const index = Math.floor(earthAngle / 15) % 24;
    return solarTerms[index];
  };
  
  // 二十四節気の解説
  const getSolarTermDescription = (term) => {
    const descriptions = {
      "春分": "昼夜の長さがほぼ等しくなる日。春の訪れを感じる時期。",
      "清明": "万物が清らかで明るく美しい時期。桜の開花が始まる。",
      "穀雨": "穀物を潤す春雨が降る時期。種まきに適した季節。",
      "立夏": "夏の始まり。新緑が美しく、気温が上がり始める。",
      "小満": "万物が次第に成長して満ち始める時期。麦の穂が実る。",
      "芒種": "稲や麦など芒（のぎ）のある穀物の種をまく時期。",
      "夏至": "一年で最も昼が長い日。本格的な夏の始まり。",
      "小暑": "暑さが本格的になる前の、まだ小さい暑さの時期。",
      "大暑": "一年で最も暑い時期。夏の盛り。",
      "立秋": "秋の始まり。残暑が厳しいが、秋の気配が感じられる。",
      "処暑": "暑さが和らぐ時期。残暑が終わりに向かう。",
      "白露": "草に露が降り始める時期。秋の気配が深まる。",
      "秋分": "昼夜の長さがほぼ等しくなる日。秋の訪れを感じる時期。",
      "寒露": "冷たい露が降りる時期。秋が深まり、朝晩が冷え込む。",
      "霜降": "霜が降り始める時期。秋の終わり、冬の始まり。",
      "立冬": "冬の始まり。本格的な寒さが訪れる。",
      "小雪": "雪が降り始める時期。まだ本格的な雪ではない。",
      "大雪": "本格的に雪が降る時期。冬の本番。",
      "冬至": "一年で最も昼が短い日。冬の最盛期。",
      "小寒": "寒さが本格的になる前の、まだ小さい寒さの時期。",
      "大寒": "一年で最も寒い時期。冬の最盛期。",
      "立春": "春の始まり。暦の上では春だが、まだ寒い。",
      "雨水": "雪が雨に変わり、氷が解け始める時期。",
      "啓蟄": "冬眠していた虫が目を覚ます時期。春の訪れ。"
    };
    return descriptions[term] || "二十四節気の一つ";
  };
  
  // 二十四節気の色分け
  const getSolarTermColor = (term) => {
    switch (term) {
      // 春
      case "春分": case "清明": case "穀雨":
        return "#10b981"; // エメラルドグリーン
      // 夏
      case "立夏": case "小満": case "芒種":
        return "#f59e0b"; // オレンジ
      // 夏 (盛夏)
      case "夏至": case "小暑": case "大暑":
        return "#ef4444"; // 赤
      // 秋
      case "立秋": case "処暑": case "白露":
        return "#d97706"; // ダークオレンジ
      // 秋 (晩秋)
      case "秋分": case "寒露": case "霜降":
        return "#b45309"; // ブラウン
      // 冬
      case "立冬": case "小雪": case "大雪":
        return "#3b82f6"; // 青
      // 冬 (厳冬)
      case "冬至":
        return "#93c5fd"; // 薄い青
      case "小寒":
        return "#60a5fa"; // 明るい青（小寒）
      case "大寒":
        return "#3b82f6"; // 濃い青（大寒 - より寒い）
      // 春 (早春)
      case "立春": case "雨水": case "啓蟄":
        return "#22c55e"; // ライムグリーン
      default:
        return "#10b981"; // デフォルト
    }
  };

  const earthAngle = getEarthAngle(currentDate);
  const moonPhase = getMoonPhase(currentDate);
  const solarTerm = getSolarTerm(earthAngle);
  
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  const dateStr = `${currentDate.getFullYear()}年${currentDate.getMonth() + 1}月${currentDate.getDate()}日`;
  const weekdayStr = `(${weekdays[currentDate.getDay()]})`;
  
  // 現在の週を計算（春分からの経過日数から、52週のうちどの週かを計算）
  const getCurrentWeek = (date) => {
    const year = date.getFullYear();
    let springEquinox = new Date(year, 2, 20, 0, 0, 0);
    if (date < springEquinox) {
      springEquinox = new Date(year - 1, 2, 20, 0, 0, 0);
    }
    const daysSinceEquinox = (date - springEquinox) / (1000 * 60 * 60 * 24);
    const weekNumber = Math.floor(daysSinceEquinox / 7) % 52;
    return weekNumber;
  };
  
  const currentWeek = getCurrentWeek(currentDate);

  // SVG用の極座標変換関数（0度=右、反時計回り）
  const polar = (cx, cy, r, deg) => {
    const rad = deg * Math.PI / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy - r * Math.sin(rad)
    };
  };

  // SVG用の弧パス生成関数
  const arcPath = (cx, cy, r, startDeg, endDeg) => {
    // 角度を正規化
    let start = startDeg % 360;
    if (start < 0) start += 360;
    let end = endDeg % 360;
    if (end < 0) end += 360;
    
    const startPoint = polar(cx, cy, r, start);
    const endPoint = polar(cx, cy, r, end);
    
    // 角度差を計算（0/360を跨ぐ場合も考慮）
    let angleDiff = end - start;
    if (angleDiff < 0) angleDiff += 360;
    const largeArc = angleDiff > 180 ? 1 : 0;
    
    return `M ${startPoint.x} ${startPoint.y} A ${r} ${r} 0 ${largeArc} 1 ${endPoint.x} ${endPoint.y}`;
  };

  // 週の色を取得（52週を色分け）
  const getWeekColor = (weekIndex) => {
    // 現在の週を強調（明るい色）
    if (weekIndex === currentWeek) {
      return '#60a5fa'; // 明るい青
    }
    // 交互に色を変える（薄い色と少し濃い色）
    const isEven = weekIndex % 2 === 0;
    return isEven ? '#3a4a5a' : '#4a5568'; // 薄いグレーと少し濃いグレー
  };

  // 地球の位置（春分=0度=右側、反時計回り）
  const earthOrbitRadius = 120;
  const earthRad = earthAngle * Math.PI / 180;
  const earthX = 200 + earthOrbitRadius * Math.cos(earthRad);
  const earthY = 200 - earthOrbitRadius * Math.sin(earthRad);

  // 月の位置（説明用：固定位置）
  // 天体図では月の位置は固定し、満ち欠けの見た目だけを表示する
  // 時間的な意味（新月/満月のイベント）は週レンズ側で表示
  const moonOrbitRadius = 30;
  const moonFixedAngle = 45; // 地球の右下45度に固定（説明用の見やすい位置）
  const moonRad = moonFixedAngle * Math.PI / 180;
  const moonX = earthX + moonOrbitRadius * Math.cos(moonRad);
  const moonY = earthY - moonOrbitRadius * Math.sin(moonRad);

  // 月の満ち欠けを描画する関数
  const renderMoonPhase = () => {
    const phase = moonPhase.phase;
    const r = 6;
    
    // 新月に近い場合
    if (phase < 0.03 || phase > 0.97) {
      return (
        <circle cx={moonX} cy={moonY} r={r} fill="#1f2937" stroke="#4b5563" strokeWidth="0.5" />
      );
    }
    
    // 満月に近い場合
    if (phase > 0.47 && phase < 0.53) {
      return (
        <circle cx={moonX} cy={moonY} r={r} fill="white" stroke="#e5e7eb" strokeWidth="0.5" />
      );
    }
    
    // 上弦・下弦（半月）
    const isWaxing = phase < 0.5;
    const illumination = isWaxing ? phase * 2 : (1 - phase) * 2;
    
    // 影の部分の位置を計算
    // 上弦（waxing）: 左側が影、右側が明るい
    // 下弦（waning）: 右側が影、左側が明るい
    const shadowOffset = isWaxing 
      ? -r * (1 - illumination)  // 左側に影
      : r * (1 - illumination);  // 右側に影
    
    const clipId = `moon-clip-${moonX}-${moonY}`;
    
    return (
      <g>
        <defs>
          {/* 明るい部分のクリップパス */}
          <clipPath id={clipId}>
            <rect
              x={isWaxing ? moonX - r + shadowOffset : moonX - r}
              y={moonY - r}
              width={r * 2 * illumination}
              height={r * 2}
            />
          </clipPath>
        </defs>
        
        {/* 月の輪郭（全体） */}
        <circle 
          cx={moonX} 
          cy={moonY} 
          r={r} 
          fill="#1f2937" 
          stroke="#9ca3af" 
          strokeWidth="0.5"
        />
        
        {/* 明るい部分（クリップで切り取り） */}
        <circle
          cx={moonX}
          cy={moonY}
          r={r}
          fill="white"
          clipPath={`url(#${clipId})`}
        />
      </g>
    );
  };

  const handleReset = () => {
    setOffsetDays(0);
    setBaseDate(new Date());
  };

  // 今日の一日ビュー用の時間計算
  const getTodayDateWithHour = (hour) => {
    const today = new Date();
    today.setHours(hour, 0, 0, 0);
    return today;
  };

  // 週の開始日（日曜日）を取得
  const getWeekStartDate = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dayOfWeek = today.getDay();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - dayOfWeek);
    return weekStart;
  };

  // 指定された曜日と時間の日付を取得
  const getDateForDayAndHour = (dayOfWeek, hour) => {
    const weekStart = getWeekStartDate();
    const targetDate = new Date(weekStart);
    targetDate.setDate(weekStart.getDate() + dayOfWeek);
    targetDate.setHours(hour, 0, 0, 0);
    return targetDate;
  };

  // 今日の一日ビューを表示
  const handleViewToday = () => {
    setOffsetDays(0);
    setBaseDate(new Date());
    setViewMode('daily');
    setSelectedHour(new Date().getHours());
  };

  // 今日の一日ビュー
  if (viewMode === 'daily') {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayDayOfWeek = today.getDay();
    const weekStart = getWeekStartDate();
    
    // 週の7日間の日付を生成
    const weekDays = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + i);
      return {
        dayOfWeek: i,
        date: date,
        dateStr: `${date.getMonth() + 1}/${date.getDate()}`,
        isToday: i === todayDayOfWeek
      };
    });

    const selectedDate = getDateForDayAndHour(selectedDayOfWeek, selectedHour);
    const selectedDateStr = `${selectedDate.getFullYear()}年${selectedDate.getMonth() + 1}月${selectedDate.getDate()}日`;
    const selectedWeekdayStr = `(${weekdays[selectedDayOfWeek]})`;
    
    const dailyEarthAngle = getEarthAngle(selectedDate);
    const dailyMoonPhase = getMoonPhase(selectedDate);
    const dailySolarTerm = getSolarTerm(dailyEarthAngle);

    // 選択した日の24時間分のデータを生成
    const hourlyData = Array.from({ length: 24 }, (_, hour) => {
      const hourDate = getDateForDayAndHour(selectedDayOfWeek, hour);
      return {
        hour,
        earthAngle: getEarthAngle(hourDate),
        moonPhase: getMoonPhase(hourDate),
        solarTerm: getSolarTerm(getEarthAngle(hourDate))
      };
    });

    // 週全体のデータ（7日×24時間）を生成
    const weeklyData = Array.from({ length: 7 }, (_, day) => {
      return Array.from({ length: 24 }, (_, hour) => {
        const date = getDateForDayAndHour(day, hour);
        return {
          day,
          hour,
          earthAngle: getEarthAngle(date),
          moonPhase: getMoonPhase(date)
        };
      });
    });

    return (
      <div className="min-h-screen bg-gray-900 text-white p-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">週のビュー</h1>
            <div className="text-xl mb-1">{selectedDateStr} {selectedWeekdayStr}</div>
            <button
              onClick={() => setViewMode('celestial')}
              className="mt-4 flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded text-sm mx-auto"
            >
              <ArrowLeft className="w-4 h-4" />
              天体位置に戻る
            </button>
          </div>

          {/* 週の進捗リング */}
          <div className="bg-gray-800 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4 text-center">週の進捗</h2>
            <div className="flex justify-center">
              <svg viewBox="0 0 200 200" className="w-64 h-64">
                <circle
                  cx="100"
                  cy="100"
                  r="80"
                  fill="none"
                  stroke="#4a5568"
                  strokeWidth="8"
                />
                {/* 週の進捗弧（日曜から現在の曜日まで） */}
                <path
                  d={`M 100 20 A 80 80 0 ${todayDayOfWeek > 3 ? 1 : 0} 1 ${
                    100 + 80 * Math.cos((todayDayOfWeek + 1) * (360 / 7) * Math.PI / 180 - Math.PI / 2)
                  } ${
                    100 + 80 * Math.sin((todayDayOfWeek + 1) * (360 / 7) * Math.PI / 180 - Math.PI / 2)
                  }`}
                  fill="none"
                  stroke="#60a5fa"
                  strokeWidth="8"
                  opacity="0.6"
                />
                {/* 7分割の区切り線 */}
                {weekDays.map((day, i) => {
                  const angle = (i * 360 / 7 - 90) * Math.PI / 180;
                  const isSelected = i === selectedDayOfWeek;
                  const isToday = day.isToday;
                  return (
                    <g key={i}>
                      <line
                        x1={100}
                        y1={100}
                        x2={100 + 80 * Math.cos(angle)}
                        y2={100 + 80 * Math.sin(angle)}
                        stroke={isSelected ? "#60a5fa" : isToday ? "#10b981" : "#4a5568"}
                        strokeWidth={isSelected ? 3 : isToday ? 2 : 1}
                        opacity={isSelected ? 1 : isToday ? 0.8 : 0.5}
                      />
                      <text
                        x={100 + 95 * Math.cos(angle)}
                        y={100 + 95 * Math.sin(angle)}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill={isSelected ? "#ffffff" : isToday ? "#10b981" : "#9ca3af"}
                        fontSize={isSelected ? "14" : isToday ? "12" : "10"}
                        fontWeight={isSelected || isToday ? "bold" : "normal"}
                      >
                        {weekdays[i]}
                      </text>
                    </g>
                  );
                })}
                {/* 中央の日付表示 */}
                <text
                  x="100"
                  y="100"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#ffffff"
                  fontSize="12"
                  fontWeight="bold"
                >
                  {weekDays[selectedDayOfWeek].dateStr}
                </text>
              </svg>
            </div>
          </div>

          {/* 週の7日間を選択するタブ */}
          <div className="bg-gray-800 rounded-lg p-4 mb-6">
            <div className="flex gap-2 overflow-x-auto">
              {weekDays.map((day, i) => {
                const isSelected = i === selectedDayOfWeek;
                const isToday = day.isToday;
                return (
                  <button
                    key={i}
                    onClick={() => {
                      setSelectedDayOfWeek(i);
                      if (isToday) {
                        setSelectedHour(new Date().getHours());
                      }
                    }}
                    className={`flex-1 min-w-[100px] px-4 py-3 rounded-lg transition-colors ${
                      isSelected
                        ? 'bg-blue-600 text-white'
                        : isToday
                        ? 'bg-green-700 text-white'
                        : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                    }`}
                  >
                    <div className="font-bold text-lg">{weekdays[i]}</div>
                    <div className="text-sm">{day.dateStr}</div>
                    {isToday && <div className="text-xs mt-1 text-green-300">今日</div>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 時間選択スライダー */}
          <div className="bg-gray-800 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-4 mb-4">
              <Clock className="w-5 h-5 text-blue-400" />
              <label className="text-sm font-medium">時間選択:</label>
              <input
                type="range"
                min="0"
                max="23"
                value={selectedHour}
                onChange={(e) => setSelectedHour(parseInt(e.target.value))}
                className="flex-1"
              />
              <div className="text-lg font-bold min-w-[60px] text-right">
                {String(selectedHour).padStart(2, '0')}:00
              </div>
            </div>
          </div>

          {/* 選択した時間の詳細情報 */}
          <div className="bg-gray-800 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4 text-center">
              {weekdays[selectedDayOfWeek]} {weekDays[selectedDayOfWeek].dateStr} {String(selectedHour).padStart(2, '0')}:00 の天体位置
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-700 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <Sun className="w-5 h-5 mr-2 text-yellow-400" />
                  <h3 className="font-bold">春分からの経過</h3>
                </div>
                <div className="text-2xl">{dailyEarthAngle.toFixed(2)}°</div>
              </div>
              <div className="bg-gray-700 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <Moon className="w-5 h-5 mr-2 text-gray-300" />
                  <h3 className="font-bold">月齢</h3>
                </div>
                <div className="text-2xl">{dailyMoonPhase.age.toFixed(2)}日</div>
                <div className="text-sm text-gray-400 mt-1">{dailyMoonPhase.name}</div>
              </div>
              <div className="bg-gray-700 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <Calendar className="w-5 h-5 mr-2 text-green-400" />
                  <h3 className="font-bold">二十四節気</h3>
                </div>
                <div className="text-2xl">{dailySolarTerm}</div>
              </div>
            </div>
          </div>

          {/* 週全体のマトリックス表示 */}
          <div className="bg-gray-800 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">週全体のマトリックス（7日×24時間）</h2>
            <div className="overflow-x-auto">
              <div className="inline-block min-w-full">
                <div className="grid grid-cols-8 gap-1 text-xs">
                  {/* ヘッダー行 */}
                  <div className="font-bold p-2 text-center">時間</div>
                  {weekDays.map((day, i) => (
                    <div
                      key={i}
                      className={`font-bold p-2 text-center ${
                        i === selectedDayOfWeek ? 'bg-blue-600' : day.isToday ? 'bg-green-700' : 'bg-gray-700'
                      }`}
                    >
                      {weekdays[i]}
                      <div className="text-xs">{day.dateStr}</div>
                    </div>
                  ))}
                  {/* データ行 */}
                  {Array.from({ length: 24 }, (_, hour) => (
                    <React.Fragment key={hour}>
                      <div className={`p-2 text-center font-bold ${
                        hour === selectedHour ? 'bg-blue-800' : 'bg-gray-700'
                      }`}>
                        {String(hour).padStart(2, '0')}
                      </div>
                      {weekDays.map((day, dayIdx) => {
                        const data = weeklyData[dayIdx][hour];
                        const isSelected = dayIdx === selectedDayOfWeek && hour === selectedHour;
                        return (
                          <div
                            key={dayIdx}
                            onClick={() => {
                              setSelectedDayOfWeek(dayIdx);
                              setSelectedHour(hour);
                            }}
                            className={`p-2 text-center cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-blue-600 border-2 border-blue-400'
                                : day.isToday && hour === new Date().getHours()
                                ? 'bg-green-800'
                                : 'bg-gray-700 hover:bg-gray-600'
                            }`}
                            title={`${weekdays[dayIdx]} ${day.dateStr} ${String(hour).padStart(2, '0')}:00`}
                          >
                            <div className="text-xs">
                              {data.earthAngle.toFixed(0)}°
                            </div>
                            <div className="text-xs text-gray-400">
                              {data.moonPhase.age.toFixed(1)}d
                            </div>
                          </div>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 選択した日の24時間の詳細表示 */}
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">
              {weekdays[selectedDayOfWeek]} {weekDays[selectedDayOfWeek].dateStr} の24時間
            </h2>
            <div className="space-y-2">
              {hourlyData.map((data, idx) => {
                const isSelected = data.hour === selectedHour;
                return (
                  <div
                    key={idx}
                    onClick={() => setSelectedHour(data.hour)}
                    className={`p-3 rounded cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-blue-600 border-2 border-blue-400'
                        : 'bg-gray-700 hover:bg-gray-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-bold min-w-[50px]">
                        {String(data.hour).padStart(2, '0')}:00
                      </div>
                      <div className="flex-1 mx-4">
                        <div className="text-sm text-gray-300">
                          地球角度: {data.earthAngle.toFixed(1)}° | 
                          月齢: {data.moonPhase.age.toFixed(1)}日 ({data.moonPhase.name}) | 
                          節気: {data.solarTerm}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 天体位置ビュー
  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">天体カレンダー</h1>
          <div className="text-xl mb-1">{dateStr} {weekdayStr}</div>
          <div className="text-sm text-gray-400">月齢: {moonPhase.age.toFixed(1)}日 ({moonPhase.name})</div>
          {offsetDays === 0 && (
            <button
              onClick={handleViewToday}
              className="mt-4 flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-sm mx-auto"
            >
              <Clock className="w-4 h-4" />
              今日の一日を見る
            </button>
          )}
        </div>

        {/* 時間スライダーと日付入力 */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6 space-y-4">
          {/* 日付入力 */}
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium whitespace-nowrap">日付指定:</label>
            <input
              type="date"
              value={currentDate.toISOString().split('T')[0]}
              onChange={(e) => {
                const selected = new Date(e.target.value + 'T00:00:00');
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const diffDays = Math.floor((selected - today) / (1000 * 60 * 60 * 24));
                setOffsetDays(diffDays);
              }}
              className="flex-1 px-3 py-1 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              今日
            </button>
          </div>
          
          {/* スライダー */}
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium whitespace-nowrap">時間移動:</label>
            <input
              type="range"
              min="-365"
              max="365"
              value={offsetDays}
              onChange={(e) => setOffsetDays(parseInt(e.target.value))}
              className="flex-1"
            />
          </div>
          
          <div className="text-center text-sm text-gray-400">
            {offsetDays === 0 ? '今日' : 
             offsetDays > 0 ? `${offsetDays}日後` : `${Math.abs(offsetDays)}日前`}
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-8 mb-6">
          <svg viewBox="0 0 400 400" className="w-full max-w-3xl mx-auto">
            {/* 地球の軌道（52週に分割して色分け） */}
            {[...Array(52)].map((_, i) => {
              const startAngle = (i * 360 / 52);
              const endAngle = ((i + 1) * 360 / 52);
              const isCurrentWeek = i === currentWeek;
              
              return (
                <path
                  key={i}
                  d={arcPath(200, 200, earthOrbitRadius, startAngle, endAngle)}
                  fill="none"
                  stroke={getWeekColor(i)}
                  strokeWidth={isCurrentWeek ? "3" : "2"}
                  opacity={isCurrentWeek ? "1" : "0.6"}
                />
              );
            })}
            
            {/* 月の軌道（説明用：薄く表示） */}
            <circle
              cx={earthX}
              cy={earthY}
              r={moonOrbitRadius}
              fill="none"
              stroke="#4a5568"
              strokeWidth="0.5"
              strokeDasharray="1,1"
              opacity="0.3"
            />

            {/* 春分・夏至・秋分・冬至の位置マーカー */}
            {/* 色分けの根拠: 季節のイメージ（春=ピンク、夏=黄色、秋=オレンジ、冬=青） */}
            {[
              { angle: 0, name: '春分', color: '#ec4899' },      // ピンク（春・桜）
              { angle: 90, name: '夏至', color: '#fbbf24' },      // 黄色（夏・太陽）
              { angle: 180, name: '秋分', color: '#f97316' },    // オレンジ（秋・紅葉）
              { angle: 270, name: '冬至', color: '#3b82f6' }       // 青（冬・寒い）
            ].map(({ angle, name, color }) => {
              const rad = angle * Math.PI / 180;
              const x1 = 200;
              const y1 = 200;
              const x2 = 200 + (earthOrbitRadius + 10) * Math.cos(rad);
              const y2 = 200 - (earthOrbitRadius + 10) * Math.sin(rad);
              const textX = 200 + (earthOrbitRadius + 15) * Math.cos(rad);
              const textY = 200 - (earthOrbitRadius + 15) * Math.sin(rad);
              
              return (
                <g key={name}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={color}
                    strokeWidth="1"
                  />
                  <text 
                    x={textX} 
                    y={textY + 3} 
                    fill={color} 
                    fontSize="10"
                    textAnchor={angle === 0 ? 'start' : angle === 180 ? 'end' : 'middle'}
                    dominantBaseline={angle === 90 ? 'text-before-edge' : angle === 270 ? 'text-after-edge' : 'middle'}
                  >
                    {name} {angle}°
                  </text>
                </g>
              );
            })}

            {/* 二十四節気の境界線（15度ごと） */}
            {[...Array(24)].map((_, i) => {
              const angle = i * 15;
              const rad = angle * Math.PI / 180;
              const r1 = earthOrbitRadius - 10;
              const r2 = earthOrbitRadius + 10;
              return (
                <line
                  key={i}
                  x1={200 + r1 * Math.cos(rad)}
                  y1={200 - r1 * Math.sin(rad)}
                  x2={200 + r2 * Math.cos(rad)}
                  y2={200 - r2 * Math.sin(rad)}
                  stroke="#4a5568"
                  strokeWidth="0.5"
                />
              );
            })}

            {/* 太陽 */}
            <circle cx="200" cy="200" r="20" fill="#fbbf24" />
            <text x="200" y="205" textAnchor="middle" fill="#1f2937" fontSize="12" fontWeight="bold">
              ☉
            </text>

            {/* 地球 */}
            <circle cx={earthX} cy={earthY} r="12" fill="#3b82f6" />
            <text x={earthX} y={earthY + 4} textAnchor="middle" fill="white" fontSize="10">
              🌍
            </text>

            {/* 月（満ち欠け表現のみ - 説明用） */}
            {/* 注意：月の位置は固定。時間的な意味（新月/満月のイベント）は週レンズ側で表示 */}
            {renderMoonPhase()}
            
            {/* 地球の角度表示 */}
            <text 
              x={earthX + 20} 
              y={earthY - 15} 
              fill="#60a5fa" 
              fontSize="10"
            >
              {earthAngle.toFixed(1)}°
            </text>
          </svg>
        </div>

        {/* 月レンズ */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">月レンズ</h2>
          {(() => {
            const lensMode = 'month';
            // レンズモードに応じて表示範囲を変更
            let windowDays, todayIndex, windowStart;
            const DAY_MS = 1000 * 60 * 60 * 24;
            
            if (lensMode === 'week') {
              windowDays = 21; // -10日 / 今日 / +10日 = 21日
              todayIndex = 10;
              windowStart = new Date(currentDate);
              windowStart.setDate(currentDate.getDate() - todayIndex);
              windowStart.setHours(0, 0, 0, 0);
            } else { // month
              windowDays = 60; // -30日 / 今日 / +30日 = 60日
              todayIndex = 30;
              windowStart = new Date(currentDate);
              windowStart.setDate(currentDate.getDate() - todayIndex);
              windowStart.setHours(0, 0, 0, 0);
            }
            
            // 日付からindexを計算する関数（統一基準）
            const getIndexFromDate = (date) => {
              const dateCopy = new Date(date);
              dateCopy.setHours(0, 0, 0, 0);
              const diffMs = dateCopy - windowStart;
              const diffDays = Math.floor(diffMs / DAY_MS);
              return diffDays;
            };
            
            // 週の開始は日曜固定（baseDOW = 0）
            const baseDOW = 0; // 日曜
            const currentDOW = currentDate.getDay(); // 0..6
            const offsetToWeekStart = (currentDOW - baseDOW + 7) % 7;
            const weekStartDate = new Date(currentDate);
            weekStartDate.setDate(currentDate.getDate() - offsetToWeekStart);
            weekStartDate.setHours(0, 0, 0, 0);
            
            // 1月1日を含む週を第1週として計算（1〜52週）
            const year = currentDate.getFullYear();
            const jan1 = new Date(year, 0, 1); // 1月1日
            jan1.setHours(0, 0, 0, 0);
            const jan1DOW = jan1.getDay(); // 1月1日の曜日
            const offsetToJan1WeekStart = (jan1DOW - baseDOW + 7) % 7;
            const firstWeekStartDate = new Date(jan1);
            firstWeekStartDate.setDate(jan1.getDate() - offsetToJan1WeekStart);
            firstWeekStartDate.setHours(0, 0, 0, 0);
            
            // 週番号を計算（1月1日を含む週を第1週とする、1〜52週）
            const daysFromFirstWeek = Math.floor((weekStartDate - firstWeekStartDate) / DAY_MS);
            let weekNumber = Math.floor(daysFromFirstWeek / 7) + 1;
            
            // 52週を超える場合は1に戻す（年をまたぐ場合の処理）
            if (weekNumber > 52) {
              weekNumber = 1;
            }
            
            // レイアウト計算
            const margin = 80;
            const usableWidth = 1000 - margin * 2;
            const baseY = 100;
            
            // 点の中心座標の計算（点中心基準に統一）
            // 年のレンズの場合は点を細かく表示するため、間隔を調整
            const step = usableWidth / (windowDays - 1);
            
            // 日付データを生成（windowStartを唯一の基準として計算）
            const dayData = Array.from({ length: windowDays }, (_, i) => {
              // windowStartからi日後の日付を計算
              const dayDate = new Date(windowStart);
              dayDate.setDate(windowStart.getDate() + i);
              dayDate.setHours(0, 0, 0, 0);
              
              // indexは常にi（0..20）
              const index = i;
              
              // x座標は統一された計算式
              const x = margin + index * step;
              
              // 今日かどうかはindexで判定
              const isToday = index === todayIndex;
              
              // weekStartDateを基準に週の判定を行う
              const diffDays = Math.floor((dayDate - weekStartDate) / DAY_MS);
              const isInCurrentWeek = diffDays >= 0 && diffDays < 7; // 今日を含む週（7日間）
              const isWeekStart = diffDays % 7 === 0; // 週の開始日
              
              // 二十四節気を計算
              const dayEarthAngle = getEarthAngle(dayDate);
              const solarTerm = getSolarTerm(dayEarthAngle);
              
              // 月齢を計算
              const moonPhase = getMoonPhase(dayDate);
              const isNewMoon = moonPhase.phase < 0.03 || moonPhase.phase > 0.97;
              const isFullMoon = moonPhase.phase > 0.47 && moonPhase.phase < 0.53;
              
              return {
                index,
                dayDate,
                x,
                isToday,
                isInCurrentWeek,
                isWeekStart,
                dayOfWeek: dayDate.getDay(),
                earthAngle: dayEarthAngle,
                solarTerm,
                moonPhase,
                isNewMoon,
                isFullMoon
              };
            });
            
            // 節気の区間を計算（開始位置と終了位置、連続させる）
            const solarTermRanges = [];
            let currentTerm = dayData[0].solarTerm;
            let startIndex = 0;
            
            for (let i = 1; i < dayData.length; i++) {
              if (dayData[i].solarTerm !== currentTerm) {
                // 前の節気の区間を保存（次の節気の開始位置まで含める）
                solarTermRanges.push({
                  solarTerm: currentTerm,
                  startIndex: startIndex,
                  endIndex: i - 1,
                  startX: dayData[startIndex].x,
                  endX: dayData[i].x, // 次の節気の開始位置まで
                  centerX: (dayData[startIndex].x + dayData[i - 1].x) / 2
                });
                // 新しい節気の開始
                currentTerm = dayData[i].solarTerm;
                startIndex = i;
              }
            }
            // 最後の節気の区間を保存
            solarTermRanges.push({
              solarTerm: currentTerm,
              startIndex: startIndex,
              endIndex: dayData.length - 1,
              startX: dayData[startIndex].x,
              endX: dayData[dayData.length - 1].x,
              centerX: (dayData[startIndex].x + dayData[dayData.length - 1].x) / 2
            });
            
            // 週インデックス・バーの範囲を計算（今日を含む週の7日間）
            let weekBarStartIndex = null;
            let weekBarEndIndex = null;
            
            dayData.forEach((day, i) => {
              if (day.isInCurrentWeek) {
                // 週の開始日（isWeekStart = true）のindexを取得
                if (day.isWeekStart) {
                  weekBarStartIndex = i;
                }
                // 週の範囲内の最後の日のindexを取得（diffDays = 6まで）
                const diffDays = Math.floor((day.dayDate - weekStartDate) / DAY_MS);
                if (diffDays < 7) {
                  weekBarEndIndex = i;
                }
              }
            });
            
            // 週バーのx座標を計算（点と点の中間まで広げる）
            let weekBarStartX = margin;
            let weekBarEndX = margin + usableWidth;
            let weekBarCenterX = margin + usableWidth / 2;
            
            if (weekBarStartIndex !== null && weekBarEndIndex !== null && 
                weekBarStartIndex >= 0 && weekBarStartIndex < windowDays &&
                weekBarEndIndex >= 0 && weekBarEndIndex < windowDays) {
              const startX = dayData[weekBarStartIndex].x;
              const endX = dayData[weekBarEndIndex].x;
              weekBarStartX = startX - step / 2; // 点の左側の中間まで
              weekBarEndX = endX + step / 2; // 点の右側の中間まで
              weekBarCenterX = (startX + endX) / 2; // 帯の中央
            }
            
            // レイアウト調整：上から順に配置（24節気と週バーの間を適切に詰める）
            const eventLabelY = 12; // イベントラベル専用レーン（上側）
            const moonY = 25; // 月の表示のY座標（点の位置）
            const solarTermY = 50; // 24節気の開始Y座標
            const solarTermHeight = 30; // 24節気の高さ
            const weekBarY = solarTermY + solarTermHeight + 10; // 24節気の下、10pxの間隔
            const weekY = 120; // 週の背景帯の中央Y座標（点の位置）
            const dateY = 155; // 今日の日付のY座標（週の点に近づける）
            
            // 新月/満月の時間的意味を表示（イベントとして）
            // 注意：天体図では月の位置は固定で満ち欠けの見た目のみ表示。
            //       時間的な意味（新月/満月のイベント）はレンズ側で表示する。
            // 範囲内で最も近い新月・満月を1つずつ見つける（windowStart基準でindexを確認）
            let nearestNewMoon = null;
            let nearestFullMoon = null;
            let minNewMoonDistance = Infinity;
            let minFullMoonDistance = Infinity;
            
            dayData.forEach((day, i) => {
              if (day.isNewMoon) {
                const distance = Math.abs(i - todayIndex);
                if (distance < minNewMoonDistance) {
                  minNewMoonDistance = distance;
                  nearestNewMoon = { day, index: i };
                }
              }
              if (day.isFullMoon) {
                const distance = Math.abs(i - todayIndex);
                if (distance < minFullMoonDistance) {
                  minFullMoonDistance = distance;
                  nearestFullMoon = { day, index: i };
                }
              }
            });
            
            // イベントラベルの端処理（左右端に近い場合は自動反転）
            const getLabelAnchor = (x, labelWidth = 40) => {
              const leftMargin = margin;
              const rightMargin = margin + usableWidth;
              const leftDistance = x - leftMargin;
              const rightDistance = rightMargin - x;
              
              if (leftDistance < labelWidth / 2) {
                return 'start'; // 左端に近い場合は左寄せ
              } else if (rightDistance < labelWidth / 2) {
                return 'end'; // 右端に近い場合は右寄せ
              }
              return 'middle'; // 中央寄せ
            };
            
            const getLabelX = (x, anchor) => {
              if (anchor === 'start') {
                return x + 5; // 点の右側に少しオフセット
              } else if (anchor === 'end') {
                return x - 5; // 点の左側に少しオフセット
              }
              return x; // 中央
            };
            
            return (
              <svg viewBox="0 0 1000 240" className="w-full max-w-5xl mx-auto" style={{ height: '240px' }}>
                
                {/* 3. 二十四節気の区間表示 */}
                {solarTermRanges.map((range, idx) => {
                  const termColor = getSolarTermColor(range.solarTerm);
                  const description = getSolarTermDescription(range.solarTerm);
                  return (
                    <g key={`solar-term-range-${idx}`}>
                      <title>{`${range.solarTerm}: ${description}`}</title>
                      {/* 節気の背景帯（ホバーでツールチップ表示） */}
                      <rect
                        x={range.startX}
                        y={solarTermY}
                        width={range.endX - range.startX}
                        height={30}
                        fill={termColor}
                        opacity="0.2"
                        rx="2"
                        style={{ cursor: 'help' }}
                      />
                      {/* 節気の境界線（うっすら、最初の節気以外） */}
                      {idx > 0 && (
                        <line
                          x1={range.startX}
                          y1={solarTermY}
                          x2={range.startX}
                          y2={solarTermY + 30}
                          stroke={termColor}
                          strokeWidth="1"
                          opacity="0.4"
                        />
                      )}
                      {/* 節気名ラベル（区間の中央、ホバーでツールチップ表示） */}
                      <text
                        x={range.centerX}
                        y={solarTermY + 20}
                        textAnchor="middle"
                        fill={termColor}
                        fontSize="20"
                        fontWeight="bold"
                        style={{ cursor: 'help' }}
                      >
                        {range.solarTerm}
                      </text>
                    </g>
                  );
                })}
                
                {/* 3. 週/月/年のインデックス・バー（強調表示） */}
                {lensMode === 'week' && weekBarStartIndex !== null && weekBarEndIndex !== null && (
                  <g>
                    <rect
                      x={weekBarStartX}
                      y={weekBarY}
                      width={weekBarEndX - weekBarStartX}
                      height={20}
                      fill="#3b82f6"
                      opacity="0.25"
                      rx="2"
                    />
                    {/* 週番号ラベル（帯の中央） */}
                    <text
                      x={weekBarCenterX}
                      y={weekBarY + 13}
                      textAnchor="middle"
                      fill="#3b82f6"
                      fontSize="16"
                      fontWeight="bold"
                    >
                      第{weekNumber}週
                    </text>
                  </g>
                )}
                {lensMode === 'month' && (() => {
                  // 月のレンズ：現在の月を強調表示
                  const currentMonth = currentDate.getMonth();
                  const currentYear = currentDate.getFullYear();
                  const monthStart = new Date(currentYear, currentMonth, 1);
                  const monthEnd = new Date(currentYear, currentMonth + 1, 0);
                  monthStart.setHours(0, 0, 0, 0);
                  monthEnd.setHours(0, 0, 0, 0);
                  
                  let monthStartIndex = null;
                  let monthEndIndex = null;
                  
                  dayData.forEach((day, i) => {
                    if (day.dayDate >= monthStart && day.dayDate <= monthEnd) {
                      if (monthStartIndex === null) monthStartIndex = i;
                      monthEndIndex = i;
                    }
                  });
                  
                  if (monthStartIndex !== null && monthEndIndex !== null) {
                    const monthStartX = dayData[monthStartIndex].x - step / 2;
                    const monthEndX = dayData[monthEndIndex].x + step / 2;
                    const monthCenterX = (dayData[monthStartIndex].x + dayData[monthEndIndex].x) / 2;
                    
                    return (
                      <g>
                        <rect
                          x={monthStartX}
                          y={weekBarY}
                          width={monthEndX - monthStartX}
                          height={20}
                          fill="#3b82f6"
                          opacity="0.25"
                          rx="2"
                        />
                        <text
                          x={monthCenterX}
                          y={weekBarY + 13}
                          textAnchor="middle"
                          fill="#3b82f6"
                          fontSize="16"
                          fontWeight="bold"
                        >
                          {currentMonth + 1}月
                        </text>
                      </g>
                    );
                  }
                  return null;
                })()}
                
                {/* 基準線（水平線） */}
                <line
                  x1={margin}
                  y1={weekY}
                  x2={margin + usableWidth}
                  y2={weekY}
                  stroke="#ffffff"
                  strokeWidth="12"
                  opacity="0.9"
                />
                
                {/* 点の表示（クリックでその日にジャンプ、満月・新月はアイコン表示） */}
                {dayData.map((day, i) => {
                  // クリックでその日にジャンプ
                  const handleDayClick = () => {
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const targetDate = new Date(day.dayDate);
                    targetDate.setHours(0, 0, 0, 0);
                    const diffDays = Math.floor((targetDate - today) / DAY_MS);
                    setOffsetDays(diffDays);
                    setBaseDate(new Date());
                  };
                  
                  // 満月・新月の判定
                  const isNearestNewMoon = nearestNewMoon && nearestNewMoon.index === i;
                  const isNearestFullMoon = nearestFullMoon && nearestFullMoon.index === i;
                  
                  // 満月・新月の場合はアイコンを表示（イベント日は3行レイアウト）
                  if (isNearestNewMoon) {
                    // イベント日のラベル基準点（丸と重ならない安全距離を確保）
                    const labelBaseY = weekY + 18;
                    const lineHeight = 14;
                    const eventColor = day.isToday ? "#ffffff" : "#9ca3af";
                    
                    return (
                      <g key={i} style={{ cursor: 'pointer' }} onClick={handleDayClick}>
                        <circle
                          cx={day.x}
                          cy={weekY}
                          r={day.isToday ? 9 : 7}
                          fill="#1f2937"
                          stroke={day.isToday ? "#ffffff" : "#4b5563"}
                          strokeWidth={day.isToday ? 3 : 2}
                        />
                        {/* 3行レイアウト：日付・曜日・イベント名 */}
                        {/* 1行目：日付 */}
                        <text
                          x={day.x}
                          y={labelBaseY}
                          textAnchor="middle"
                          fill={eventColor}
                          fontSize={day.isToday ? "20" : "14"}
                          fontWeight="bold"
                        >
                          {day.dayDate.getMonth() + 1}/{day.dayDate.getDate()}
                        </text>
                        {/* 2行目：曜日 */}
                        <text
                          x={day.x}
                          y={labelBaseY + lineHeight}
                          textAnchor="middle"
                          fill={eventColor}
                          fontSize={day.isToday ? "16" : "12"}
                        >
                          ({weekdays[day.dayOfWeek]})
                        </text>
                        {/* 3行目：イベント名 */}
                        <text
                          x={day.x}
                          y={labelBaseY + lineHeight * 2}
                          textAnchor="middle"
                          fill={eventColor}
                          fontSize={day.isToday ? "14" : "12"}
                          fontWeight="bold"
                        >
                          新月
                        </text>
                      </g>
                    );
                  }
                  
                  if (isNearestFullMoon) {
                    // イベント日のラベル基準点（丸と重ならない安全距離を確保）
                    const labelBaseY = weekY + 18;
                    const lineHeight = 14;
                    const eventColor = day.isToday ? "#ffffff" : "#fbbf24";
                    
                    return (
                      <g key={i} style={{ cursor: 'pointer' }} onClick={handleDayClick}>
                        <circle
                          cx={day.x}
                          cy={weekY}
                          r={day.isToday ? 11 : 9}
                          fill="#fbbf24"
                          stroke={day.isToday ? "#ffffff" : "#fde047"}
                          strokeWidth={day.isToday ? 3 : 2}
                        />
                        {/* 3行レイアウト：日付・曜日・イベント名 */}
                        {/* 1行目：日付 */}
                        <text
                          x={day.x}
                          y={labelBaseY}
                          textAnchor="middle"
                          fill={eventColor}
                          fontSize={day.isToday ? "20" : "14"}
                          fontWeight="bold"
                        >
                          {day.dayDate.getMonth() + 1}/{day.dayDate.getDate()}
                        </text>
                        {/* 2行目：曜日 */}
                        <text
                          x={day.x}
                          y={labelBaseY + lineHeight}
                          textAnchor="middle"
                          fill={eventColor}
                          fontSize={day.isToday ? "16" : "12"}
                        >
                          ({weekdays[day.dayOfWeek]})
                        </text>
                        {/* 3行目：イベント名 */}
                        <text
                          x={day.x}
                          y={labelBaseY + lineHeight * 2}
                          textAnchor="middle"
                          fill={eventColor}
                          fontSize={day.isToday ? "14" : "12"}
                          fontWeight="bold"
                        >
                          満月
                        </text>
                      </g>
                    );
                  }
                  
                  // 通常の点
                  const pointSize = day.isToday ? 9 : 5;
                  const fillColor = day.isToday ? "#60a5fa" : "#9ca3af";
                  
                  return (
                    <circle
                      key={i}
                      cx={day.x}
                      cy={weekY}
                      r={pointSize}
                      fill={fillColor}
                      stroke={day.isToday ? "#ffffff" : "none"}
                      strokeWidth={day.isToday ? 3 : 0}
                      style={{ cursor: 'pointer' }}
                      onClick={handleDayClick}
                    />
                  );
                })}
                
                {/* 4. 今日の日付ラベル（最下部、満月・新月のイベント日でない場合のみ表示） */}
                {dayData[todayIndex] && 
                 !(nearestNewMoon && nearestNewMoon.index === todayIndex) &&
                 !(nearestFullMoon && nearestFullMoon.index === todayIndex) && (
                  <g>
                    <text
                      x={dayData[todayIndex].x}
                      y={dateY}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="28"
                      fontWeight="bold"
                    >
                      {dayData[todayIndex].dayDate.getMonth() + 1}/{dayData[todayIndex].dayDate.getDate()}
                    </text>
                    <text
                      x={dayData[todayIndex].x}
                      y={dateY + 25}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="22"
                    >
                      ({weekdays[dayData[todayIndex].dayOfWeek]})
                    </text>
                  </g>
                )}
                
              </svg>
            );
          })()}
        </div>

        {/* 週レンズ */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">週レンズ</h2>
          {(() => {
            const lensMode = 'week';
            // レンズモードに応じて表示範囲を変更
            let windowDays, todayIndex, windowStart;
            const DAY_MS = 1000 * 60 * 60 * 24;
            
            if (lensMode === 'week') {
              windowDays = 21; // -10日 / 今日 / +10日 = 21日
              todayIndex = 10;
              windowStart = new Date(currentDate);
              windowStart.setDate(currentDate.getDate() - todayIndex);
              windowStart.setHours(0, 0, 0, 0);
            } else { // month
              windowDays = 60; // -30日 / 今日 / +30日 = 60日
              todayIndex = 30;
              windowStart = new Date(currentDate);
              windowStart.setDate(currentDate.getDate() - todayIndex);
              windowStart.setHours(0, 0, 0, 0);
            }
            
            // 日付からindexを計算する関数（統一基準）
            const getIndexFromDate = (date) => {
              const dateCopy = new Date(date);
              dateCopy.setHours(0, 0, 0, 0);
              const diffMs = dateCopy - windowStart;
              const diffDays = Math.floor(diffMs / DAY_MS);
              return diffDays;
            };
            
            // 週の開始は日曜固定（baseDOW = 0）
            const baseDOW = 0; // 日曜
            const currentDOW = currentDate.getDay(); // 0..6
            const offsetToWeekStart = (currentDOW - baseDOW + 7) % 7;
            const weekStartDate = new Date(currentDate);
            weekStartDate.setDate(currentDate.getDate() - offsetToWeekStart);
            weekStartDate.setHours(0, 0, 0, 0);
            
            // 1月1日を含む週を第1週として計算（1〜52週）
            const year = currentDate.getFullYear();
            const jan1 = new Date(year, 0, 1); // 1月1日
            jan1.setHours(0, 0, 0, 0);
            const jan1DOW = jan1.getDay(); // 1月1日の曜日
            const offsetToJan1WeekStart = (jan1DOW - baseDOW + 7) % 7;
            const firstWeekStartDate = new Date(jan1);
            firstWeekStartDate.setDate(jan1.getDate() - offsetToJan1WeekStart);
            firstWeekStartDate.setHours(0, 0, 0, 0);
            
            // 週番号を計算（1月1日を含む週を第1週とする、1〜52週）
            const daysFromFirstWeek = Math.floor((weekStartDate - firstWeekStartDate) / DAY_MS);
            let weekNumber = Math.floor(daysFromFirstWeek / 7) + 1;
            
            // 52週を超える場合は1に戻す（年をまたぐ場合の処理）
            if (weekNumber > 52) {
              weekNumber = 1;
            }
            
            // レイアウト計算
            const margin = 80;
            const usableWidth = 1000 - margin * 2;
            const baseY = 100;
            
            // 点の中心座標の計算（点中心基準に統一）
            const step = usableWidth / (windowDays - 1);
            
            // 日付データを生成（windowStartを唯一の基準として計算）
            const dayData = Array.from({ length: windowDays }, (_, i) => {
              // windowStartからi日後の日付を計算
              const dayDate = new Date(windowStart);
              dayDate.setDate(windowStart.getDate() + i);
              dayDate.setHours(0, 0, 0, 0);
              
              // indexは常にi
              const index = i;
              
              // x座標は統一された計算式
              const x = margin + index * step;
              
              // 今日かどうかはindexで判定
              const isToday = index === todayIndex;
              
              // weekStartDateを基準に週の判定を行う
              const diffDays = Math.floor((dayDate - weekStartDate) / DAY_MS);
              const isInCurrentWeek = diffDays >= 0 && diffDays < 7; // 今日を含む週（7日間）
              const isWeekStart = diffDays % 7 === 0; // 週の開始日
              
              // 二十四節気を計算
              const dayEarthAngle = getEarthAngle(dayDate);
              const solarTerm = getSolarTerm(dayEarthAngle);
              
              // 月齢を計算
              const moonPhase = getMoonPhase(dayDate);
              const isNewMoon = moonPhase.phase < 0.03 || moonPhase.phase > 0.97;
              const isFullMoon = moonPhase.phase > 0.47 && moonPhase.phase < 0.53;
              
              return {
                index,
                dayDate,
                x,
                isToday,
                isInCurrentWeek,
                isWeekStart,
                dayOfWeek: dayDate.getDay(),
                earthAngle: dayEarthAngle,
                solarTerm,
                moonPhase,
                isNewMoon,
                isFullMoon
              };
            });
            
            // 節気の区間を計算（開始位置と終了位置、連続させる）
            const solarTermRanges = [];
            let currentTerm = dayData[0].solarTerm;
            let startIndex = 0;
            
            for (let i = 1; i < dayData.length; i++) {
              if (dayData[i].solarTerm !== currentTerm) {
                // 前の節気の区間を保存（次の節気の開始位置まで含める）
                solarTermRanges.push({
                  solarTerm: currentTerm,
                  startIndex: startIndex,
                  endIndex: i - 1,
                  startX: dayData[startIndex].x,
                  endX: dayData[i].x, // 次の節気の開始位置まで
                  centerX: (dayData[startIndex].x + dayData[i - 1].x) / 2
                });
                // 新しい節気の開始
                currentTerm = dayData[i].solarTerm;
                startIndex = i;
              }
            }
            // 最後の節気の区間を保存
            solarTermRanges.push({
              solarTerm: currentTerm,
              startIndex: startIndex,
              endIndex: dayData.length - 1,
              startX: dayData[startIndex].x,
              endX: dayData[dayData.length - 1].x,
              centerX: (dayData[startIndex].x + dayData[dayData.length - 1].x) / 2
            });
            
            // 週インデックス・バーの範囲を計算（今日を含む週の7日間）
            let weekBarStartIndex = null;
            let weekBarEndIndex = null;
            
            dayData.forEach((day, i) => {
              if (day.isInCurrentWeek) {
                // 週の開始日（isWeekStart = true）のindexを取得
                if (day.isWeekStart) {
                  weekBarStartIndex = i;
                }
                // 週の範囲内の最後の日のindexを取得（diffDays = 6まで）
                const diffDays = Math.floor((day.dayDate - weekStartDate) / DAY_MS);
                if (diffDays < 7) {
                  weekBarEndIndex = i;
                }
              }
            });
            
            // 週バーのx座標を計算（点と点の中間まで広げる）
            let weekBarStartX = margin;
            let weekBarEndX = margin + usableWidth;
            let weekBarCenterX = margin + usableWidth / 2;
            
            if (weekBarStartIndex !== null && weekBarEndIndex !== null && 
                weekBarStartIndex >= 0 && weekBarStartIndex < windowDays &&
                weekBarEndIndex >= 0 && weekBarEndIndex < windowDays) {
              const startX = dayData[weekBarStartIndex].x;
              const endX = dayData[weekBarEndIndex].x;
              weekBarStartX = startX - step / 2; // 点の左側の中間まで
              weekBarEndX = endX + step / 2; // 点の右側の中間まで
              weekBarCenterX = (startX + endX) / 2; // 帯の中央
            }
            
            // レイアウト調整：上から順に配置（24節気と週バーの間を適切に詰める）
            const eventLabelY = 12; // イベントラベル専用レーン（上側）
            const moonY = 25; // 月の表示のY座標（点の位置）
            const solarTermY = 50; // 24節気の開始Y座標
            const solarTermHeight = 30; // 24節気の高さ
            const weekBarY = solarTermY + solarTermHeight + 10; // 24節気の下、10pxの間隔
            const weekY = 120; // 週の背景帯の中央Y座標（点の位置）
            const dateY = 155; // 今日の日付のY座標（週の点に近づける）
            
            // 新月/満月の時間的意味を表示（イベントとして）
            // 注意：天体図では月の位置は固定で満ち欠けの見た目のみ表示。
            //       時間的な意味（新月/満月のイベント）はレンズ側で表示する。
            // 範囲内で最も近い新月・満月を1つずつ見つける（windowStart基準でindexを確認）
            let nearestNewMoon = null;
            let nearestFullMoon = null;
            let minNewMoonDistance = Infinity;
            let minFullMoonDistance = Infinity;
            
            dayData.forEach((day, i) => {
              if (day.isNewMoon) {
                const distance = Math.abs(i - todayIndex);
                if (distance < minNewMoonDistance) {
                  minNewMoonDistance = distance;
                  nearestNewMoon = { day, index: i };
                }
              }
              if (day.isFullMoon) {
                const distance = Math.abs(i - todayIndex);
                if (distance < minFullMoonDistance) {
                  minFullMoonDistance = distance;
                  nearestFullMoon = { day, index: i };
                }
              }
            });
            
            // イベントラベルの端処理（左右端に近い場合は自動反転）
            const getLabelAnchor = (x, labelWidth = 40) => {
              const leftMargin = margin;
              const rightMargin = margin + usableWidth;
              const leftDistance = x - leftMargin;
              const rightDistance = rightMargin - x;
              
              if (leftDistance < labelWidth / 2) {
                return 'start'; // 左端に近い場合は左寄せ
              } else if (rightDistance < labelWidth / 2) {
                return 'end'; // 右端に近い場合は右寄せ
              }
              return 'middle'; // 中央寄せ
            };
            
            const getLabelX = (x, anchor) => {
              if (anchor === 'start') {
                return x + 5; // 点の右側に少しオフセット
              } else if (anchor === 'end') {
                return x - 5; // 点の左側に少しオフセット
              }
              return x; // 中央
            };
            
            return (
              <svg viewBox="0 0 1000 240" className="w-full max-w-5xl mx-auto" style={{ height: '240px' }}>
                
                {/* 3. 二十四節気の区間表示 */}
                {solarTermRanges.map((range, idx) => {
                  const termColor = getSolarTermColor(range.solarTerm);
                  const description = getSolarTermDescription(range.solarTerm);
                  return (
                    <g key={`solar-term-range-${idx}`}>
                      <title>{`${range.solarTerm}: ${description}`}</title>
                      {/* 節気の背景帯（ホバーでツールチップ表示） */}
                      <rect
                        x={range.startX}
                        y={solarTermY}
                        width={range.endX - range.startX}
                        height={30}
                        fill={termColor}
                        opacity="0.2"
                        rx="2"
                        style={{ cursor: 'help' }}
                      />
                      {/* 節気の境界線（うっすら、最初の節気以外） */}
                      {idx > 0 && (
                        <line
                          x1={range.startX}
                          y1={solarTermY}
                          x2={range.startX}
                          y2={solarTermY + 30}
                          stroke={termColor}
                          strokeWidth="1"
                          opacity="0.4"
                        />
                      )}
                      {/* 節気名ラベル（区間の中央、ホバーでツールチップ表示） */}
                      <text
                        x={range.centerX}
                        y={solarTermY + 20}
                        textAnchor="middle"
                        fill={termColor}
                        fontSize="20"
                        fontWeight="bold"
                        style={{ cursor: 'help' }}
                      >
                        {range.solarTerm}
                      </text>
                    </g>
                  );
                })}
                
                {/* 3. 週/月/年のインデックス・バー（強調表示） */}
                {lensMode === 'week' && weekBarStartIndex !== null && weekBarEndIndex !== null && (
                  <g>
                    <rect
                      x={weekBarStartX}
                      y={weekBarY}
                      width={weekBarEndX - weekBarStartX}
                      height={20}
                      fill="#3b82f6"
                      opacity="0.25"
                      rx="2"
                    />
                    {/* 週番号ラベル（帯の中央） */}
                    <text
                      x={weekBarCenterX}
                      y={weekBarY + 13}
                      textAnchor="middle"
                      fill="#3b82f6"
                      fontSize="16"
                      fontWeight="bold"
                    >
                      第{weekNumber}週
                    </text>
                  </g>
                )}
                {lensMode === 'month' && (() => {
                  // 月のレンズ：現在の月を強調表示
                  const currentMonth = currentDate.getMonth();
                  const currentYear = currentDate.getFullYear();
                  const monthStart = new Date(currentYear, currentMonth, 1);
                  const monthEnd = new Date(currentYear, currentMonth + 1, 0);
                  monthStart.setHours(0, 0, 0, 0);
                  monthEnd.setHours(0, 0, 0, 0);
                  
                  let monthStartIndex = null;
                  let monthEndIndex = null;
                  
                  dayData.forEach((day, i) => {
                    if (day.dayDate >= monthStart && day.dayDate <= monthEnd) {
                      if (monthStartIndex === null) monthStartIndex = i;
                      monthEndIndex = i;
                    }
                  });
                  
                  if (monthStartIndex !== null && monthEndIndex !== null) {
                    const monthStartX = dayData[monthStartIndex].x - step / 2;
                    const monthEndX = dayData[monthEndIndex].x + step / 2;
                    const monthCenterX = (dayData[monthStartIndex].x + dayData[monthEndIndex].x) / 2;
                    
                    return (
                      <g>
                        <rect
                          x={monthStartX}
                          y={weekBarY}
                          width={monthEndX - monthStartX}
                          height={20}
                          fill="#3b82f6"
                          opacity="0.25"
                          rx="2"
                        />
                        <text
                          x={monthCenterX}
                          y={weekBarY + 13}
                          textAnchor="middle"
                          fill="#3b82f6"
                          fontSize="16"
                          fontWeight="bold"
                        >
                          {currentMonth + 1}月
                        </text>
                      </g>
                    );
                  }
                  return null;
                })()}
                
                {/* 基準線（水平線） */}
                <line
                  x1={margin}
                  y1={weekY}
                  x2={margin + usableWidth}
                  y2={weekY}
                  stroke="#ffffff"
                  strokeWidth="12"
                  opacity="0.9"
                />
                
                {/* 点の表示（クリックでその日にジャンプ、満月・新月はアイコン表示） */}
                {dayData.map((day, i) => {
                  // クリックでその日にジャンプ
                  const handleDayClick = () => {
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const targetDate = new Date(day.dayDate);
                    targetDate.setHours(0, 0, 0, 0);
                    const diffDays = Math.floor((targetDate - today) / DAY_MS);
                    setOffsetDays(diffDays);
                    setBaseDate(new Date());
                  };
                  
                  // 満月・新月の判定
                  const isNearestNewMoon = nearestNewMoon && nearestNewMoon.index === i;
                  const isNearestFullMoon = nearestFullMoon && nearestFullMoon.index === i;
                  
                  // 満月・新月の場合はアイコンを表示（イベント日は3行レイアウト）
                  if (isNearestNewMoon) {
                    // イベント日のラベル基準点（丸と重ならない安全距離を確保）
                    const labelBaseY = weekY + 18;
                    const lineHeight = 14;
                    const eventColor = day.isToday ? "#ffffff" : "#9ca3af";
                    
                    return (
                      <g key={i} style={{ cursor: 'pointer' }} onClick={handleDayClick}>
                        <circle
                          cx={day.x}
                          cy={weekY}
                          r={day.isToday ? 9 : 7}
                          fill="#1f2937"
                          stroke={day.isToday ? "#ffffff" : "#4b5563"}
                          strokeWidth={day.isToday ? 3 : 2}
                        />
                        {/* 3行レイアウト：日付・曜日・イベント名 */}
                        {/* 1行目：日付 */}
                        <text
                          x={day.x}
                          y={labelBaseY}
                          textAnchor="middle"
                          fill={eventColor}
                          fontSize={day.isToday ? "20" : "14"}
                          fontWeight="bold"
                        >
                          {day.dayDate.getMonth() + 1}/{day.dayDate.getDate()}
                        </text>
                        {/* 2行目：曜日 */}
                        <text
                          x={day.x}
                          y={labelBaseY + lineHeight}
                          textAnchor="middle"
                          fill={eventColor}
                          fontSize={day.isToday ? "16" : "12"}
                        >
                          ({weekdays[day.dayOfWeek]})
                        </text>
                        {/* 3行目：イベント名 */}
                        <text
                          x={day.x}
                          y={labelBaseY + lineHeight * 2}
                          textAnchor="middle"
                          fill={eventColor}
                          fontSize={day.isToday ? "14" : "12"}
                          fontWeight="bold"
                        >
                          新月
                        </text>
                      </g>
                    );
                  }
                  
                  if (isNearestFullMoon) {
                    // イベント日のラベル基準点（丸と重ならない安全距離を確保）
                    const labelBaseY = weekY + 18;
                    const lineHeight = 14;
                    const eventColor = day.isToday ? "#ffffff" : "#fbbf24";
                    
                    return (
                      <g key={i} style={{ cursor: 'pointer' }} onClick={handleDayClick}>
                        <circle
                          cx={day.x}
                          cy={weekY}
                          r={day.isToday ? 11 : 9}
                          fill="#fbbf24"
                          stroke={day.isToday ? "#ffffff" : "#fde047"}
                          strokeWidth={day.isToday ? 3 : 2}
                        />
                        {/* 3行レイアウト：日付・曜日・イベント名 */}
                        {/* 1行目：日付 */}
                        <text
                          x={day.x}
                          y={labelBaseY}
                          textAnchor="middle"
                          fill={eventColor}
                          fontSize={day.isToday ? "20" : "14"}
                          fontWeight="bold"
                        >
                          {day.dayDate.getMonth() + 1}/{day.dayDate.getDate()}
                        </text>
                        {/* 2行目：曜日 */}
                        <text
                          x={day.x}
                          y={labelBaseY + lineHeight}
                          textAnchor="middle"
                          fill={eventColor}
                          fontSize={day.isToday ? "16" : "12"}
                        >
                          ({weekdays[day.dayOfWeek]})
                        </text>
                        {/* 3行目：イベント名 */}
                        <text
                          x={day.x}
                          y={labelBaseY + lineHeight * 2}
                          textAnchor="middle"
                          fill={eventColor}
                          fontSize={day.isToday ? "14" : "12"}
                          fontWeight="bold"
                        >
                          満月
                        </text>
                      </g>
                    );
                  }
                  
                  // 通常の点
                  const pointSize = day.isToday ? 9 : 5;
                  const fillColor = day.isToday ? "#60a5fa" : "#9ca3af";
                  
                  return (
                    <circle
                      key={i}
                      cx={day.x}
                      cy={weekY}
                      r={pointSize}
                      fill={fillColor}
                      stroke={day.isToday ? "#ffffff" : "none"}
                      strokeWidth={day.isToday ? 3 : 0}
                      style={{ cursor: 'pointer' }}
                      onClick={handleDayClick}
                    />
                  );
                })}
                
                {/* 4. 今日の日付ラベル（最下部、満月・新月のイベント日でない場合のみ表示） */}
                {dayData[todayIndex] && 
                 !(nearestNewMoon && nearestNewMoon.index === todayIndex) &&
                 !(nearestFullMoon && nearestFullMoon.index === todayIndex) && (
                  <g>
                    <text
                      x={dayData[todayIndex].x}
                      y={dateY}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="28"
                      fontWeight="bold"
                    >
                      {dayData[todayIndex].dayDate.getMonth() + 1}/{dayData[todayIndex].dayDate.getDate()}
                    </text>
                    <text
                      x={dayData[todayIndex].x}
                      y={dateY + 25}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="22"
                    >
                      ({weekdays[dayData[todayIndex].dayOfWeek]})
                    </text>
                  </g>
                )}
                
              </svg>
            );
          })()}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex items-center mb-2">
              <Sun className="w-5 h-5 mr-2 text-yellow-400" />
              <h3 className="font-bold">春分からの経過</h3>
            </div>
            <div className="text-2xl">{earthAngle.toFixed(1)}°</div>
            <div className="text-sm text-gray-400 mt-1">
              {Math.floor(earthAngle / 360 * 365.25)}日経過
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex items-center mb-2">
              <Moon className="w-5 h-5 mr-2 text-gray-300" />
              <h3 className="font-bold">月齢</h3>
            </div>
            <div className="text-2xl">{moonPhase.age.toFixed(1)}日</div>
            <div className="text-sm text-gray-400 mt-1">
              {moonPhase.name}
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex items-center mb-2">
              <Calendar className="w-5 h-5 mr-2 text-green-400" />
              <h3 className="font-bold">二十四節気</h3>
            </div>
            <div className="text-2xl">{solarTerm}</div>
            <div className="text-sm text-gray-400 mt-1">
              現在の節気
            </div>
          </div>
        </div>

        <div className="text-center mt-8 text-sm text-gray-500">
          太陽系における地球と月の現在位置（地球暦準拠）
        </div>
      </div>
    </div>
  );
};

export default CelestialCalendar;
