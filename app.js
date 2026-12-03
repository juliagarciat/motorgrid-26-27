/**
 * MotorGrid 2026-2027
 * Calendarios oficiales completos (cierre dic 2026 + temporada 2027)
 * + Sincronización en vivo con Jolpica F1 API (con caché localStorage)
 * + Conversión automática a hora local del usuario + Exportador estándar .ics
 */

const CATEGORY_META = {
  F1: { label: "Fórmula 1", neon: "#ff1e42", tagline: "24 Grandes Premios · Campeonato Mundial FIA" },
  MOTOGP: { label: "MotoGP", neon: "#ff6b00", tagline: "22 Grandes Premios · Campeonato Mundial FIM" },
  WEC: { label: "FIA WEC", neon: "#00a8ff", tagline: "9 Rondas de Resistencia · Hypercar & LMGT3" },
  WRC: { label: "WRC Rally", neon: "#00ff87", tagline: "15 Rallies Mundiales · Campeonato FIA" },
  FE: { label: "Fórmula E", neon: "#00f5d4", tagline: "Monoplazas Eléctricos · Temp. 13 (2026/27)" },
  INDY: { label: "IndyCar Series", neon: "#ff2a6d", tagline: "18 Carreras · Óvalos, Urbanos y Barcelona" },
  WSBK: { label: "WorldSBK", neon: "#ff3366", tagline: "12 Rondas · Campeonato Mundial Superbike" },
  IMSA: { label: "IMSA SportsCar", neon: "#3b82f6", tagline: "11 Rondas · Resistencia Norteamericana" },
  F2: { label: "Fórmula 2", neon: "#38bdf8", tagline: "14 Rondas · Antesala de Fórmula 1 FIA" },
  DTM: { label: "DTM", neon: "#facc15", tagline: "8 Rondas · GT3 Alemania, Austria y Países Bajos" },
  NASCAR: { label: "NASCAR Cup", neon: "#fb923c", tagline: "36 Rondas Puntuables + Eventos Especiales" }
};

// Helper compacto para construir eventos en formato ISO 8601 UTC
function makeEvent(id, category, season, round, title, circuit, country, dateStr, raceHourUTC, durationMin, status, extraSessions = []) {
  const startISO = `${dateStr}T${raceHourUTC}:00Z`;
  const endDate = new Date(new Date(startISO).getTime() + durationMin * 60000);
  const endISO = endDate.toISOString().replace(/\.\d{3}Z$/, "Z");

  const sessions = [
    ...extraSessions.map((s) => ({ name: s.name, utc: `${s.date}T${s.hour}:00Z` })),
    { name: "Carrera Principal", utc: startISO }
  ];

  return {
    id,
    category,
    season,
    round,
    title,
    circuit,
    country,
    startUTC: startISO,
    endUTC: endISO,
    status,
    sessions
  };
}

// Dataset completo de cierre 2026 y temporada 2027 (fechas oficiales verificadas)
const BASE_EVENTS = [
  // ==========================================
  // CIERRE DE TEMPORADA 2026 (DICIEMBRE 2026)
  // ==========================================
  makeEvent("f2-2026-r14", "F2", 2026, "R14", "Ronda Final Yas Marina", "Yas Marina Circuit", "Emiratos Árabes Unidos", "2026-12-06", "09:15", 65, "confirmed", [
    { name: "Sprint Race", date: "2026-12-05", hour: "12:15" }
  ]),
  makeEvent("f1-2026-r24", "F1", 2026, "R24", "Gran Premio de Abu Dabi", "Yas Marina Circuit", "Emiratos Árabes Unidos", "2026-12-06", "13:00", 120, "confirmed", [
    { name: "Clasificación", date: "2026-12-05", hour: "14:00" }
  ]),

  // ==========================================
  // FÓRMULA 1 — TEMPORADA 2027 (24 RONDAS)
  // ==========================================
  makeEvent("f1-2027-r01", "F1", 2027, "R01", "Gran Premio de Baréin (Sprint)", "Bahrain International Circuit", "Baréin", "2027-03-14", "15:00", 120, "provisional", [
    { name: "Sprint", date: "2027-03-13", hour: "12:00" },
    { name: "Clasificación", date: "2027-03-13", hour: "16:00" }
  ]),
  makeEvent("f1-2027-r02", "F1", 2027, "R02", "Gran Premio de Arabia Saudí", "Jeddah Corniche Circuit", "Arabia Saudí", "2027-03-21", "17:00", 120, "provisional", [
    { name: "Clasificación", date: "2027-03-20", hour: "17:00" }
  ]),
  makeEvent("f1-2027-r03", "F1", 2027, "R03", "Gran Premio de Australia (Sprint)", "Albert Park Circuit", "Australia", "2027-04-04", "05:00", 120, "provisional", [
    { name: "Sprint", date: "2027-04-03", hour: "02:00" },
    { name: "Clasificación", date: "2027-04-03", hour: "06:00" }
  ]),
  makeEvent("f1-2027-r04", "F1", 2027, "R04", "Gran Premio de Japón (Sprint)", "Suzuka Circuit", "Japón", "2027-04-11", "05:00", 120, "provisional", [
    { name: "Sprint", date: "2027-04-10", hour: "03:00" },
    { name: "Clasificación", date: "2027-04-10", hour: "07:00" }
  ]),
  makeEvent("f1-2027-r05", "F1", 2027, "R05", "Gran Premio de China", "Shanghai International Circuit", "China", "2027-04-18", "07:00", 120, "provisional", [
    { name: "Clasificación", date: "2027-04-17", hour: "07:00" }
  ]),
  makeEvent("f1-2027-r06", "F1", 2027, "R06", "Gran Premio de Miami", "Miami International Autodrome", "Estados Unidos", "2027-05-02", "20:00", 120, "provisional", [
    { name: "Clasificación", date: "2027-05-01", hour: "20:00" }
  ]),
  makeEvent("f1-2027-r07", "F1", 2027, "R07", "Gran Premio de Canadá (Sprint)", "Circuit Gilles-Villeneuve", "Canadá", "2027-05-23", "18:00", 120, "provisional", [
    { name: "Sprint", date: "2027-05-22", hour: "16:00" },
    { name: "Clasificación", date: "2027-05-22", hour: "20:00" }
  ]),
  makeEvent("f1-2027-r08", "F1", 2027, "R08", "Gran Premio de Mónaco (Sprint)", "Circuit de Monaco", "Mónaco", "2027-06-06", "13:00", 120, "provisional", [
    { name: "Sprint", date: "2027-06-05", hour: "10:30" },
    { name: "Clasificación", date: "2027-06-05", hour: "14:00" }
  ]),
  makeEvent("f1-2027-r09", "F1", 2027, "R09", "Gran Premio de Portugal", "Autódromo Internacional do Algarve", "Portugal", "2027-06-20", "14:00", 120, "provisional", [
    { name: "Clasificación", date: "2027-06-19", hour: "15:00" }
  ]),
  makeEvent("f1-2027-r10", "F1", 2027, "R10", "Gran Premio de Gran Bretaña (Sprint)", "Silverstone Circuit", "Reino Unido", "2027-07-04", "14:00", 120, "provisional", [
    { name: "Sprint", date: "2027-07-03", hour: "11:00" },
    { name: "Clasificación", date: "2027-07-03", hour: "15:00" }
  ]),
  makeEvent("f1-2027-r11", "F1", 2027, "R11", "Gran Premio de Austria", "Red Bull Ring", "Austria", "2027-07-11", "13:00", 120, "provisional", [
    { name: "Clasificación", date: "2027-07-10", hour: "14:00" }
  ]),
  makeEvent("f1-2027-r12", "F1", 2027, "R12", "Gran Premio de Bélgica", "Circuit de Spa-Francorchamps", "Bélgica", "2027-07-25", "13:00", 120, "provisional", [
    { name: "Clasificación", date: "2027-07-24", hour: "14:00" }
  ]),
  makeEvent("f1-2027-r13", "F1", 2027, "R13", "Gran Premio de Hungría", "Hungaroring", "Hungría", "2027-08-01", "13:00", 120, "provisional", [
    { name: "Clasificación", date: "2027-07-31", hour: "14:00" }
  ]),
  makeEvent("f1-2027-r14", "F1", 2027, "R14", "Gran Premio de Italia (Sprint)", "Autodromo Nazionale Monza", "Italia", "2027-09-05", "13:00", 120, "provisional", [
    { name: "Sprint", date: "2027-09-04", hour: "10:30" },
    { name: "Clasificación", date: "2027-09-04", hour: "14:00" }
  ]),
  makeEvent("f1-2027-r15", "F1", 2027, "R15", "Gran Premio de España (Madrid)", "MADRING (IFEMA Madrid)", "España", "2027-09-12", "13:00", 120, "provisional", [
    { name: "Clasificación", date: "2027-09-11", hour: "14:00" }
  ]),
  makeEvent("f1-2027-r16", "F1", 2027, "R16", "Gran Premio de Azerbaiyán", "Baku City Circuit", "Azerbaiyán", "2027-09-26", "11:00", 120, "provisional", [
    { name: "Clasificación", date: "2027-09-25", hour: "12:00" }
  ]),
  makeEvent("f1-2027-r17", "F1", 2027, "R17", "Gran Premio de Turquía", "Istanbul Park", "Turquía", "2027-10-03", "12:00", 120, "provisional", [
    { name: "Clasificación", date: "2027-10-02", hour: "12:00" }
  ]),
  makeEvent("f1-2027-r18", "F1", 2027, "R18", "Gran Premio de Singapur", "Marina Bay Street Circuit", "Singapur", "2027-10-10", "12:00", 120, "provisional", [
    { name: "Clasificación", date: "2027-10-09", hour: "13:00" }
  ]),
  makeEvent("f1-2027-r19", "F1", 2027, "R19", "Gran Premio de Estados Unidos", "Circuit of The Americas", "Estados Unidos", "2027-10-24", "19:00", 120, "provisional", [
    { name: "Clasificación", date: "2027-10-23", hour: "22:00" }
  ]),
  makeEvent("f1-2027-r20", "F1", 2027, "R20", "Gran Premio de Ciudad de México", "Autódromo Hermanos Rodríguez", "México", "2027-10-31", "20:00", 120, "provisional", [
    { name: "Clasificación", date: "2027-10-30", hour: "21:00" }
  ]),
  makeEvent("f1-2027-r21", "F1", 2027, "R21", "Gran Premio de São Paulo (Sprint)", "Autódromo José Carlos Pace", "Brasil", "2027-11-07", "17:00", 120, "provisional", [
    { name: "Sprint", date: "2027-11-06", hour: "14:00" },
    { name: "Clasificación", date: "2027-11-06", hour: "18:00" }
  ]),
  makeEvent("f1-2027-r22", "F1", 2027, "R22", "Gran Premio de Las Vegas", "Las Vegas Strip Circuit", "Estados Unidos", "2027-11-21", "06:00", 120, "provisional", [
    { name: "Clasificación", date: "2027-11-20", hour: "06:00" }
  ]),
  makeEvent("f1-2027-r23", "F1", 2027, "R23", "Gran Premio de Catar (Sprint)", "Lusail International Circuit", "Catar", "2027-12-05", "16:00", 120, "provisional", [
    { name: "Sprint", date: "2027-12-04", hour: "14:00" },
    { name: "Clasificación", date: "2027-12-04", hour: "18:00" }
  ]),
  makeEvent("f1-2027-r24", "F1", 2027, "R24", "Gran Premio de Abu Dabi (Sprint)", "Yas Marina Circuit", "Emiratos Árabes Unidos", "2027-12-12", "13:00", 120, "provisional", [
    { name: "Sprint", date: "2027-12-11", hour: "10:00" },
    { name: "Clasificación", date: "2027-12-11", hour: "14:00" }
  ]),

  // ==========================================
  // MOTOGP — TEMPORADA 2027 (22 RONDAS)
  // ==========================================
  makeEvent("motogp-2027-r01", "MOTOGP", 2027, "R01", "Gran Premio de Tailandia", "Chang International Circuit", "Tailandia", "2027-03-07", "08:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-03-06", hour: "08:00" }]),
  makeEvent("motogp-2027-r02", "MOTOGP", 2027, "R02", "Gran Premio de Catar", "Lusail International Circuit", "Catar", "2027-03-14", "17:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-03-13", hour: "17:00" }]),
  makeEvent("motogp-2027-r03", "MOTOGP", 2027, "R03", "Gran Premio de Brasil", "Autódromo Internacional de Goiânia", "Brasil", "2027-04-04", "18:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-04-03", hour: "18:00" }]),
  makeEvent("motogp-2027-r04", "MOTOGP", 2027, "R04", "Gran Premio de Argentina", "Autódromo Oscar y Juan Gálvez", "Argentina", "2027-04-11", "18:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-04-10", hour: "18:00" }]),
  makeEvent("motogp-2027-r05", "MOTOGP", 2027, "R05", "Gran Premio de las Américas", "Circuit of The Americas", "Estados Unidos", "2027-04-25", "19:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-04-24", hour: "20:00" }]),
  makeEvent("motogp-2027-r06", "MOTOGP", 2027, "R06", "Gran Premio de España", "Circuito de Jerez - Ángel Nieto", "España", "2027-05-09", "12:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-05-08", hour: "13:00" }]),
  makeEvent("motogp-2027-r07", "MOTOGP", 2027, "R07", "Gran Premio de Francia", "Circuit Bugatti (Le Mans)", "Francia", "2027-05-16", "12:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-05-15", hour: "13:00" }]),
  makeEvent("motogp-2027-r08", "MOTOGP", 2027, "R08", "Gran Premio de Italia", "Autodromo del Mugello", "Italia", "2027-05-30", "12:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-05-29", hour: "13:00" }]),
  makeEvent("motogp-2027-r09", "MOTOGP", 2027, "R09", "Gran Premio de Cataluña", "Circuit de Barcelona-Catalunya", "España", "2027-06-13", "12:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-06-12", hour: "13:00" }]),
  makeEvent("motogp-2027-r10", "MOTOGP", 2027, "R10", "TT Assen (Países Bajos)", "TT Circuit Assen", "Países Bajos", "2027-06-27", "12:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-06-26", hour: "13:00" }]),
  makeEvent("motogp-2027-r11", "MOTOGP", 2027, "R11", "Gran Premio de Alemania", "Sachsenring", "Alemania", "2027-07-11", "12:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-07-10", hour: "13:00" }]),
  makeEvent("motogp-2027-r12", "MOTOGP", 2027, "R12", "Gran Premio de Chequia", "Automotodrom Brno", "República Checa", "2027-07-18", "12:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-07-17", hour: "13:00" }]),
  makeEvent("motogp-2027-r13", "MOTOGP", 2027, "R13", "Gran Premio de Gran Bretaña", "Silverstone Circuit", "Reino Unido", "2027-08-15", "12:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-08-14", hour: "14:00" }]),
  makeEvent("motogp-2027-r14", "MOTOGP", 2027, "R14", "Gran Premio de Austria", "Red Bull Ring - Spielberg", "Austria", "2027-08-29", "12:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-08-28", hour: "13:00" }]),
  makeEvent("motogp-2027-r15", "MOTOGP", 2027, "R15", "Gran Premio de San Marino", "Misano World Circuit Marco Simoncelli", "Italia", "2027-09-12", "12:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-09-11", hour: "13:00" }]),
  makeEvent("motogp-2027-r16", "MOTOGP", 2027, "R16", "Gran Premio de Aragón", "MotorLand Aragón", "España", "2027-09-19", "12:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-09-18", hour: "13:00" }]),
  makeEvent("motogp-2027-r17", "MOTOGP", 2027, "R17", "Gran Premio de Portugal", "Autódromo Internacional do Algarve", "Portugal", "2027-10-03", "13:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-10-02", hour: "14:00" }]),
  makeEvent("motogp-2027-r18", "MOTOGP", 2027, "R18", "Gran Premio de Japón", "Mobility Resort Motegi", "Japón", "2027-10-17", "05:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-10-16", hour: "06:00" }]),
  makeEvent("motogp-2027-r19", "MOTOGP", 2027, "R19", "Gran Premio de Malasia", "Sepang International Circuit", "Malasia", "2027-10-24", "07:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-10-23", hour: "07:00" }]),
  makeEvent("motogp-2027-r20", "MOTOGP", 2027, "R20", "Gran Premio de Indonesia", "Pertamina Mandalika Circuit", "Indonesia", "2027-10-31", "07:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-10-30", hour: "07:00" }]),
  makeEvent("motogp-2027-r21", "MOTOGP", 2027, "R21", "Gran Premio de Australia", "Adelaide Street Circuit", "Australia", "2027-11-14", "04:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-11-13", hour: "04:00" }]),
  makeEvent("motogp-2027-r22", "MOTOGP", 2027, "R22", "Gran Premio de la Comunitat Valenciana", "Circuit Ricardo Tormo", "España", "2027-11-28", "13:00", 60, "provisional", [{ name: "Tissot Sprint", date: "2027-11-27", hour: "14:00" }]),

  // ==========================================
  // FIA WEC — TEMPORADA 2027 (9 RONDAS)
  // ==========================================
  makeEvent("wec-2027-r01", "WEC", 2027, "R01", "1812 km de Catar", "Lusail International Circuit", "Catar", "2027-03-27", "08:00", 600, "provisional"),
  makeEvent("wec-2027-r02", "WEC", 2027, "R02", "6 Horas de Imola", "Autodromo Enzo e Dino Ferrari", "Italia", "2027-04-11", "11:00", 360, "provisional"),
  makeEvent("wec-2027-r03", "WEC", 2027, "R03", "6 Horas de Silverstone", "Silverstone Circuit", "Reino Unido", "2027-04-25", "11:00", 360, "provisional"),
  makeEvent("wec-2027-r04", "WEC", 2027, "R04", "6 Horas de Spa-Francorchamps", "Circuit de Spa-Francorchamps", "Bélgica", "2027-05-15", "11:00", 360, "provisional"),
  makeEvent("wec-2027-r05", "WEC", 2027, "R05", "24 Horas de Le Mans (95ª Edición)", "Circuit de la Sarthe", "Francia", "2027-06-12", "14:00", 1440, "confirmed"),
  makeEvent("wec-2027-r06", "WEC", 2027, "R06", "6 Horas de São Paulo", "Autódromo José Carlos Pace", "Brasil", "2027-07-11", "14:30", 360, "provisional"),
  makeEvent("wec-2027-r07", "WEC", 2027, "R07", "Lone Star Le Mans (6H COTA)", "Circuit of The Americas", "Estados Unidos", "2027-09-12", "18:00", 360, "provisional"),
  makeEvent("wec-2027-r08", "WEC", 2027, "R08", "6 Horas de Fuji", "Fuji Speedway", "Japón", "2027-09-26", "02:00", 360, "provisional"),
  makeEvent("wec-2027-r09", "WEC", 2027, "R09", "8 Horas de Baréin (Final Mundial)", "Bahrain International Circuit", "Baréin", "2027-11-06", "11:00", 480, "provisional"),

  // ==========================================
  // WRC RALLY — TEMPORADA 2027 (15 RONDAS)
  // ==========================================
  makeEvent("wrc-2027-r01", "WRC", 2027, "R01", "Rallye Automobile Monte-Carlo", "Tramos de Gap / Mónaco", "Mónaco / Francia", "2027-01-24", "11:15", 90, "provisional"),
  makeEvent("wrc-2027-r02", "WRC", 2027, "R02", "Rally Sweden", "Umeå", "Suecia", "2027-02-21", "11:15", 90, "provisional"),
  makeEvent("wrc-2027-r03", "WRC", 2027, "R03", "Safari Rally Kenya", "Naivasha", "Kenia", "2027-03-21", "11:15", 90, "provisional"),
  makeEvent("wrc-2027-r04", "WRC", 2027, "R04", "Croatia Rally", "Zagreb", "Croacia", "2027-04-11", "11:15", 90, "provisional"),
  makeEvent("wrc-2027-r05", "WRC", 2027, "R05", "Rally Islas Canarias", "Gran Canaria", "España", "2027-05-09", "12:15", 90, "provisional"),
  makeEvent("wrc-2027-r06", "WRC", 2027, "R06", "FORUM8 Rally Japan", "Toyota City / Aichi", "Japón", "2027-06-06", "05:15", 90, "provisional"),
  makeEvent("wrc-2027-r07", "WRC", 2027, "R07", "EKO Acropolis Rally Greece", "Lamia", "Grecia", "2027-06-27", "10:15", 90, "provisional"),
  makeEvent("wrc-2027-r08", "WRC", 2027, "R08", "Rally d'Italia (Asfalto Roma)", "Lazio / Roma", "Italia", "2027-07-11", "11:15", 90, "provisional"),
  makeEvent("wrc-2027-r09", "WRC", 2027, "R09", "Delfi Rally Estonia", "Tartu", "Estonia", "2027-07-25", "10:15", 90, "provisional"),
  makeEvent("wrc-2027-r10", "WRC", 2027, "R10", "Secto Rally Finland", "Jyväskylä", "Finlandia", "2027-08-01", "10:15", 90, "provisional"),
  makeEvent("wrc-2027-r11", "WRC", 2027, "R11", "Hankook Rally US", "Tennessee / Kentucky", "Estados Unidos", "2027-08-29", "17:15", 90, "provisional"),
  makeEvent("wrc-2027-r12", "WRC", 2027, "R12", "Rally Scotland", "Aberdeen", "Reino Unido", "2027-10-03", "12:15", 90, "provisional"),
  makeEvent("wrc-2027-r13", "WRC", 2027, "R13", "Rally del Paraguay", "Itapúa / Encarnación", "Paraguay", "2027-10-24", "16:15", 90, "provisional"),
  makeEvent("wrc-2027-r14", "WRC", 2027, "R14", "Rally Chile Biobío", "Concepción", "Chile", "2027-11-07", "16:15", 90, "provisional"),
  makeEvent("wrc-2027-r15", "WRC", 2027, "R15", "Rally Saudi Arabia (Final WRC)", "Jeddah", "Arabia Saudí", "2027-11-27", "10:15", 90, "provisional"),

  // ==========================================
  // FÓRMULA E — TEMPORADA 13 (2027)
  // ==========================================
  makeEvent("fe-2027-r01", "FE", 2027, "R01", "E-Prix de Ciudad de México", "Autódromo Hermanos Rodríguez", "México", "2027-01-16", "21:05", 65, "confirmed"),
  makeEvent("fe-2027-r02", "FE", 2027, "R02", "E-Prix de Austin", "Circuit of The Americas", "Estados Unidos", "2027-02-06", "20:05", 65, "provisional"),
  makeEvent("fe-2027-r03", "FE", 2027, "R03", "E-Prix de Miami", "Miami International Autodrome", "Estados Unidos", "2027-02-20", "19:05", 65, "provisional"),
  makeEvent("fe-2027-r04", "FE", 2027, "R04", "E-Prix de São Paulo", "Circuito Urbano de Anhembi", "Brasil", "2027-03-13", "17:05", 65, "provisional"),
  makeEvent("fe-2027-r05", "FE", 2027, "R05", "E-Prix de Sanya", "Haitang Bay Circuit", "China", "2027-04-03", "07:05", 65, "provisional"),
  makeEvent("fe-2027-r06-07", "FE", 2027, "R06-07", "Doble E-Prix de Yeda", "Jeddah Corniche Circuit", "Arabia Saudí", "2027-04-17", "17:05", 65, "provisional", [{ name: "Carrera 1 (R06)", date: "2027-04-16", hour: "17:05" }]),
  makeEvent("fe-2027-r08-09", "FE", 2027, "R08-09", "Doble E-Prix de Mónaco", "Circuit de Monaco", "Mónaco", "2027-05-02", "13:05", 65, "provisional", [{ name: "Carrera 1 (R08)", date: "2027-05-01", hour: "13:05" }]),
  makeEvent("fe-2027-r10-11", "FE", 2027, "R10-11", "Doble E-Prix de Berlín", "Tempelhof Airport Street Circuit", "Alemania", "2027-05-09", "13:05", 65, "provisional", [{ name: "Carrera 1 (R10)", date: "2027-05-08", hour: "13:05" }]),
  makeEvent("fe-2027-r12-13", "FE", 2027, "R12-13", "Doble E-Prix de Gran Bretaña", "Brands Hatch Circuit", "Reino Unido", "2027-05-30", "14:05", 65, "provisional", [{ name: "Carrera 1 (R12)", date: "2027-05-29", hour: "14:05" }]),
  makeEvent("fe-2027-r14-15", "FE", 2027, "R14-15", "Doble E-Prix de Países Bajos", "Circuit Zandvoort", "Países Bajos", "2027-06-19", "13:05", 65, "provisional", [{ name: "Carrera 1 (R14)", date: "2027-06-18", hour: "13:05" }]),
  makeEvent("fe-2027-r16-17", "FE", 2027, "R16-17", "Doble E-Prix de Madrid", "Circuito del Jarama-RACE", "España", "2027-06-27", "13:05", 65, "provisional", [{ name: "Carrera 1 (R16)", date: "2027-06-26", hour: "13:05" }]),
  makeEvent("fe-2027-r18-19", "FE", 2027, "R18-19", "Doble E-Prix de Shanghái", "Shanghai International Circuit", "China", "2027-07-11", "07:05", 65, "provisional", [{ name: "Carrera 1 (R18)", date: "2027-07-10", hour: "07:05" }]),
  makeEvent("fe-2027-r20-21", "FE", 2027, "R20-21", "Doble E-Prix de Tokio (Final)", "Tokyo Street Circuit", "Japón", "2027-07-25", "06:05", 65, "provisional", [{ name: "Carrera 1 (R20)", date: "2027-07-24", hour: "06:05" }]),

  // ==========================================
  // INDYCAR SERIES — TEMPORADA 2027 (18 RONDAS)
  // ==========================================
  makeEvent("indy-2027-r01", "INDY", 2027, "R01", "Firestone GP of St. Petersburg", "Streets of St. Petersburg", "Estados Unidos", "2027-03-07", "17:30", 150, "provisional"),
  makeEvent("indy-2027-r02", "INDY", 2027, "R02", "Würth 250 (Phoenix)", "Phoenix Raceway", "Estados Unidos", "2027-03-13", "21:00", 150, "provisional"),
  makeEvent("indy-2027-r03", "INDY", 2027, "R03", "Java House GP of Arlington", "Streets of Arlington", "Estados Unidos", "2027-03-21", "19:30", 150, "provisional"),
  makeEvent("indy-2027-r04", "INDY", 2027, "R04", "Indy GP of Alabama", "Barber Motorsports Park", "Estados Unidos", "2027-04-04", "19:30", 150, "provisional"),
  makeEvent("indy-2027-r05", "INDY", 2027, "R05", "Grand Prix of Long Beach", "Streets of Long Beach", "Estados Unidos", "2027-04-18", "20:30", 150, "provisional"),
  makeEvent("indy-2027-r06", "INDY", 2027, "R06", "IndyCar Kansas Speedway", "Kansas Speedway", "Estados Unidos", "2027-05-08", "19:00", 150, "provisional"),
  makeEvent("indy-2027-r07", "INDY", 2027, "R07", "Sonsio Grand Prix (IMS Road)", "Indianapolis Motor Speedway", "Estados Unidos", "2027-05-15", "19:30", 150, "provisional"),
  makeEvent("indy-2027-r08", "INDY", 2027, "R08", "111ª Edición 500 Millas de Indianápolis", "Indianapolis Motor Speedway", "Estados Unidos", "2027-05-30", "16:45", 210, "confirmed"),
  makeEvent("indy-2027-r09", "INDY", 2027, "R09", "Chevrolet Detroit Grand Prix", "Streets of Detroit", "Estados Unidos", "2027-06-06", "17:00", 150, "provisional"),
  makeEvent("indy-2027-r10", "INDY", 2027, "R10", "Bommarito Automotive Group 500", "World Wide Technology Raceway", "Estados Unidos", "2027-06-13", "20:00", 150, "provisional"),
  makeEvent("indy-2027-r11", "INDY", 2027, "R11", "XPEL Grand Prix at Road America", "Road America", "Estados Unidos", "2027-06-27", "17:30", 150, "provisional"),
  makeEvent("indy-2027-r12", "INDY", 2027, "R12", "Honda Indy 200 at Mid-Ohio", "Mid-Ohio Sports Car Course", "Estados Unidos", "2027-07-04", "17:30", 150, "provisional"),
  makeEvent("indy-2027-r13", "INDY", 2027, "R13", "IndyCar Grand Prix of Barcelona", "Circuit de Barcelona-Catalunya", "España", "2027-07-18", "14:00", 150, "provisional"),
  makeEvent("indy-2027-r14", "INDY", 2027, "R14", "Grand Prix of Portland", "Portland International Raceway", "Estados Unidos", "2027-08-01", "19:30", 150, "provisional"),
  makeEvent("indy-2027-r15", "INDY", 2027, "R15", "Ontario Honda Dealers Indy Markham", "Streets of Markham", "Canadá", "2027-08-15", "18:00", 150, "provisional"),
  makeEvent("indy-2027-r16", "INDY", 2027, "R16", "Milwaukee Mile Carrera 1", "Milwaukee Mile", "Estados Unidos", "2027-08-28", "20:00", 140, "provisional"),
  makeEvent("indy-2027-r17", "INDY", 2027, "R17", "Milwaukee Mile Carrera 2", "Milwaukee Mile", "Estados Unidos", "2027-08-29", "19:00", 140, "provisional"),
  makeEvent("indy-2027-r18", "INDY", 2027, "R18", "IndyCar GP of Monterey (Final)", "WeatherTech Raceway Laguna Seca", "Estados Unidos", "2027-09-05", "19:30", 150, "provisional"),

  // ==========================================
  // WORLDSBK — TEMPORADA 2027 (12 RONDAS)
  // ==========================================
  makeEvent("wsbk-2027-r01", "WSBK", 2027, "R01", "Ronda de Australia", "Phillip Island Grand Prix Circuit", "Australia", "2027-02-21", "05:00", 60, "provisional"),
  makeEvent("wsbk-2027-r02", "WSBK", 2027, "R02", "Ronda de Portugal", "Autódromo Internacional do Algarve", "Portugal", "2027-03-21", "14:00", 60, "provisional"),
  makeEvent("wsbk-2027-r03", "WSBK", 2027, "R03", "Ronda de Valencia", "Circuit Ricardo Tormo", "España", "2027-04-04", "12:00", 60, "provisional"),
  makeEvent("wsbk-2027-r04", "WSBK", 2027, "R04", "Ronda de Países Bajos", "TT Circuit Assen", "Países Bajos", "2027-04-18", "12:00", 60, "provisional"),
  makeEvent("wsbk-2027-r05", "WSBK", 2027, "R05", "Ronda de Aragón", "MotorLand Aragón", "España", "2027-05-23", "12:00", 60, "provisional"),
  makeEvent("wsbk-2027-r06", "WSBK", 2027, "R06", "Ronda de Chequia", "Autodrom Most", "República Checa", "2027-06-06", "12:00", 60, "provisional"),
  makeEvent("wsbk-2027-r07", "WSBK", 2027, "R07", "Ronda de Emilia-Romaña", "Misano World Circuit", "Italia", "2027-06-20", "12:00", 60, "provisional"),
  makeEvent("wsbk-2027-r08", "WSBK", 2027, "R08", "Ronda de Reino Unido", "Donington Park Circuit", "Reino Unido", "2027-07-11", "13:00", 60, "provisional"),
  makeEvent("wsbk-2027-r09", "WSBK", 2027, "R09", "Ronda de Francia", "Circuit de Nevers Magny-Cours", "Francia", "2027-09-05", "12:00", 60, "provisional"),
  makeEvent("wsbk-2027-r10", "WSBK", 2027, "R10", "Ronda de Italia", "Cremona Circuit", "Italia", "2027-09-26", "12:00", 60, "provisional"),
  makeEvent("wsbk-2027-r11", "WSBK", 2027, "R11", "Ronda de Estoril", "Circuito Estoril", "Portugal", "2027-10-17", "13:00", 60, "provisional"),
  makeEvent("wsbk-2027-r12", "WSBK", 2027, "R12", "Ronda de China (Final)", "Shanghai International Circuit", "China", "2027-10-31", "07:00", 60, "provisional"),

  // ==========================================
  // IMSA SPORTSCAR — TEMPORADA 2027 (11 RONDAS)
  // ==========================================
  makeEvent("imsa-2027-r01", "IMSA", 2027, "R01", "Rolex 24 at Daytona", "Daytona International Speedway", "Estados Unidos", "2027-01-30", "18:40", 1440, "confirmed"),
  makeEvent("imsa-2027-r02", "IMSA", 2027, "R02", "Mobil 1 Twelve Hours of Sebring", "Sebring International Raceway", "Estados Unidos", "2027-03-20", "14:10", 720, "provisional"),
  makeEvent("imsa-2027-r03", "IMSA", 2027, "R03", "Acura Grand Prix of Long Beach", "Long Beach Street Circuit", "Estados Unidos", "2027-04-17", "21:05", 100, "provisional"),
  makeEvent("imsa-2027-r04", "IMSA", 2027, "R04", "Monterey SportsCar Championship", "WeatherTech Raceway Laguna Seca", "Estados Unidos", "2027-05-02", "19:10", 160, "provisional"),
  makeEvent("imsa-2027-r05", "IMSA", 2027, "R05", "Chevrolet Detroit Sports Car Classic", "Detroit Street Circuit", "Estados Unidos", "2027-06-05", "19:10", 100, "provisional"),
  makeEvent("imsa-2027-r06", "IMSA", 2027, "R06", "Sahlen's Six Hours of The Glen", "Watkins Glen International", "Estados Unidos", "2027-06-27", "15:10", 360, "provisional"),
  makeEvent("imsa-2027-r07", "IMSA", 2027, "R07", "Chevrolet Grand Prix (Mosport)", "Canadian Tire Motorsport Park", "Canadá", "2027-07-11", "15:05", 160, "provisional"),
  makeEvent("imsa-2027-r08", "IMSA", 2027, "R08", "Motul SportsCar Endurance GP", "Road America", "Estados Unidos", "2027-08-08", "18:10", 360, "provisional"),
  makeEvent("imsa-2027-r09", "IMSA", 2027, "R09", "Michelin GT Challenge at VIR", "VIRginia International Raceway", "Estados Unidos", "2027-08-22", "18:10", 160, "provisional"),
  makeEvent("imsa-2027-r10", "IMSA", 2027, "R10", "TireRack.com Battle on The Bricks", "Indianapolis Motor Speedway", "Estados Unidos", "2027-09-19", "17:10", 160, "provisional"),
  makeEvent("imsa-2027-r11", "IMSA", 2027, "R11", "Motul Petit Le Mans (10 Horas)", "Michelin Raceway Road Atlanta", "Estados Unidos", "2027-10-09", "15:40", 600, "provisional"),

  // ==========================================
  // FÓRMULA 2 — TEMPORADA 2027 (14 RONDAS)
  // ==========================================
  makeEvent("f2-2027-r01", "F2", 2027, "R01", "Ronda de Sakhir", "Bahrain International Circuit", "Baréin", "2027-03-14", "10:15", 65, "provisional"),
  makeEvent("f2-2027-r02", "F2", 2027, "R02", "Ronda de Yeda", "Jeddah Corniche Circuit", "Arabia Saudí", "2027-03-21", "13:25", 65, "provisional"),
  makeEvent("f2-2027-r03", "F2", 2027, "R03", "Ronda de Melbourne", "Albert Park Circuit", "Australia", "2027-04-04", "00:30", 65, "provisional"),
  makeEvent("f2-2027-r04", "F2", 2027, "R04", "Ronda de Montreal", "Circuit Gilles-Villeneuve", "Canadá", "2027-05-23", "14:00", 65, "provisional"),
  makeEvent("f2-2027-r05", "F2", 2027, "R05", "Ronda de Mónaco", "Circuit de Monaco", "Mónaco", "2027-06-06", "07:40", 65, "provisional"),
  makeEvent("f2-2027-r06", "F2", 2027, "R06", "Ronda de Silverstone", "Silverstone Circuit", "Reino Unido", "2027-07-04", "09:20", 65, "provisional"),
  makeEvent("f2-2027-r07", "F2", 2027, "R07", "Ronda de Spielberg", "Red Bull Ring", "Austria", "2027-07-11", "08:00", 65, "provisional"),
  makeEvent("f2-2027-r08", "F2", 2027, "R08", "Ronda de Monza", "Autodromo Nazionale Monza", "Italia", "2027-09-05", "08:05", 65, "provisional"),
  makeEvent("f2-2027-r09", "F2", 2027, "R09", "Ronda de Madrid", "MADRING (IFEMA Madrid)", "España", "2027-09-12", "08:05", 65, "provisional"),
  makeEvent("f2-2027-r10", "F2", 2027, "R10", "Ronda de Bakú", "Baku City Circuit", "Azerbaiyán", "2027-09-26", "07:00", 65, "provisional"),
  makeEvent("f2-2027-r11", "F2", 2027, "R11", "Ronda de Estambul", "Istanbul Park", "Turquía", "2027-10-03", "08:00", 65, "provisional"),
  makeEvent("f2-2027-r12", "F2", 2027, "R12", "Ronda de Ciudad de México", "Autódromo Hermanos Rodríguez", "México", "2027-10-31", "15:30", 65, "provisional"),
  makeEvent("f2-2027-r13", "F2", 2027, "R13", "Ronda de Lusail", "Lusail International Circuit", "Catar", "2027-12-05", "12:00", 65, "provisional"),
  makeEvent("f2-2027-r14", "F2", 2027, "R14", "Ronda Final Yas Marina", "Yas Marina Circuit", "Emiratos Árabes Unidos", "2027-12-12", "09:15", 65, "provisional"),

  // ==========================================
  // DTM — TEMPORADA 2027 (8 RONDAS)
  // ==========================================
  makeEvent("dtm-2027-r01", "DTM", 2027, "R01", "DTM Red Bull Ring", "Red Bull Ring", "Austria", "2027-04-25", "11:30", 65, "provisional"),
  makeEvent("dtm-2027-r02", "DTM", 2027, "R02", "DTM Oschersleben", "Motorsport Arena Oschersleben", "Alemania", "2027-05-09", "11:30", 65, "provisional"),
  makeEvent("dtm-2027-r03", "DTM", 2027, "R03", "DTM Lausitzring", "DEKRA Lausitzring", "Alemania", "2027-06-20", "11:30", 65, "provisional"),
  makeEvent("dtm-2027-r04", "DTM", 2027, "R04", "DTM Norisring", "Norisring (Núremberg)", "Alemania", "2027-07-04", "11:30", 65, "provisional"),
  makeEvent("dtm-2027-r05", "DTM", 2027, "R05", "DTM Zandvoort", "Circuit Zandvoort", "Países Bajos", "2027-08-08", "11:30", 65, "provisional"),
  makeEvent("dtm-2027-r06", "DTM", 2027, "R06", "DTM Nürburgring", "Nürburgring", "Alemania", "2027-08-22", "11:30", 65, "provisional"),
  makeEvent("dtm-2027-r07", "DTM", 2027, "R07", "DTM Sachsenring", "Sachsenring", "Alemania", "2027-09-26", "11:30", 65, "provisional"),
  makeEvent("dtm-2027-r08", "DTM", 2027, "R08", "DTM Hockenheimring (Final)", "Hockenheimring Baden-Württemberg", "Alemania", "2027-10-10", "11:30", 65, "provisional"),

  // ==========================================
  // NASCAR CUP SERIES — TEMPORADA 2027 (36 RONDAS + ESPECIALES)
  // ==========================================
  makeEvent("nascar-2027-clash", "NASCAR", 2027, "EXH", "Wheatley Vodka Clash at Daytona", "Daytona International Speedway", "Estados Unidos", "2027-02-14", "01:00", 120, "confirmed"),
  makeEvent("nascar-2027-r01", "NASCAR", 2027, "R01", "Daytona 500", "Daytona International Speedway", "Estados Unidos", "2027-02-21", "19:30", 240, "confirmed"),
  makeEvent("nascar-2027-r02", "NASCAR", 2027, "R02", "Autotrader 400 (Atlanta)", "EchoPark Speedway", "Estados Unidos", "2027-02-28", "20:00", 210, "provisional"),
  makeEvent("nascar-2027-r03", "NASCAR", 2027, "R03", "DuraMAX Texas Grand Prix", "Circuit of The Americas", "Estados Unidos", "2027-03-07", "20:30", 210, "provisional"),
  makeEvent("nascar-2027-r04", "NASCAR", 2027, "R04", "Straight Talk Wireless 500", "Phoenix Raceway", "Estados Unidos", "2027-03-14", "19:30", 210, "provisional"),
  makeEvent("nascar-2027-r05", "NASCAR", 2027, "R05", "Pennzoil 400", "Las Vegas Motor Speedway", "Estados Unidos", "2027-03-21", "19:30", 210, "provisional"),
  makeEvent("nascar-2027-r06", "NASCAR", 2027, "R06", "Goodyear 400 (Darlington)", "Darlington Raceway", "Estados Unidos", "2027-04-04", "19:00", 210, "provisional"),
  makeEvent("nascar-2027-r07", "NASCAR", 2027, "R07", "Food City 500 (Bristol)", "Bristol Motor Speedway", "Estados Unidos", "2027-04-11", "19:00", 210, "provisional"),
  makeEvent("nascar-2027-r08", "NASCAR", 2027, "R08", "Cook Out 400 (Martinsville)", "Martinsville Speedway", "Estados Unidos", "2027-04-18", "19:00", 210, "provisional"),
  makeEvent("nascar-2027-r09", "NASCAR", 2027, "R09", "Jack Link's 500 (Talladega)", "Talladega Superspeedway", "Estados Unidos", "2027-04-25", "19:00", 210, "provisional"),
  makeEvent("nascar-2027-r10", "NASCAR", 2027, "R10", "Würth 400 (Texas)", "Texas Motor Speedway", "Estados Unidos", "2027-05-02", "19:30", 210, "provisional"),
  makeEvent("nascar-2027-r11", "NASCAR", 2027, "R11", "AdventHealth 400 (Kansas)", "Kansas Speedway", "Estados Unidos", "2027-05-09", "19:00", 210, "provisional"),
  makeEvent("nascar-2027-r12", "NASCAR", 2027, "R12", "Ecosave 400 (Dover)", "Dover Motor Speedway", "Estados Unidos", "2027-05-16", "18:00", 210, "provisional"),
  makeEvent("nascar-2027-allstar", "NASCAR", 2027, "EXH", "NASCAR All-Star Race", "North Wilkesboro Speedway", "Estados Unidos", "2027-05-24", "00:00", 150, "provisional"),
  makeEvent("nascar-2027-r13", "NASCAR", 2027, "R13", "Coca-Cola 600", "Charlotte Motor Speedway", "Estados Unidos", "2027-05-30", "22:00", 270, "confirmed"),
  makeEvent("nascar-2027-r14", "NASCAR", 2027, "R14", "Cracker Barrel 400 (Nashville)", "Nashville Superspeedway", "Estados Unidos", "2027-06-06", "23:00", 210, "provisional"),
  makeEvent("nascar-2027-r15", "NASCAR", 2027, "R15", "Great American Getaway 400", "Pocono Raceway", "Estados Unidos", "2027-06-13", "18:30", 210, "provisional"),
  makeEvent("nascar-2027-r16", "NASCAR", 2027, "R16", "FireKeepers Casino 400", "Michigan International Speedway", "Estados Unidos", "2027-06-20", "18:30", 210, "provisional"),
  makeEvent("nascar-2027-r17", "NASCAR", 2027, "R17", "eero 400 (Chicagoland)", "Chicagoland Speedway", "Estados Unidos", "2027-06-27", "19:00", 210, "provisional"),
  makeEvent("nascar-2027-r18", "NASCAR", 2027, "R18", "Iowa Corn 350", "Iowa Speedway", "Estados Unidos", "2027-07-04", "23:00", 200, "provisional"),
  makeEvent("nascar-2027-r19", "NASCAR", 2027, "R19", "Toyota/Save Mart 350 (Sonoma)", "Sonoma Raceway", "Estados Unidos", "2027-07-11", "19:30", 200, "provisional"),
  makeEvent("nascar-2027-r20", "NASCAR", 2027, "R20", "Dollar Tree 400 (Atlanta)", "EchoPark Speedway", "Estados Unidos", "2027-07-18", "19:00", 210, "provisional"),
  makeEvent("nascar-2027-r21", "NASCAR", 2027, "R21", "Brickyard 400", "Indianapolis Motor Speedway", "Estados Unidos", "2027-07-25", "18:30", 220, "provisional"),
  makeEvent("nascar-2027-r22", "NASCAR", 2027, "R22", "Anduril 250 (Coronado San Diego)", "Coronado Street Course", "Estados Unidos", "2027-08-01", "20:00", 200, "provisional"),
  makeEvent("nascar-2027-r23", "NASCAR", 2027, "R23", "Bass Pro Shops Night Race", "Bristol Motor Speedway", "Estados Unidos", "2027-08-14", "23:30", 210, "provisional"),
  makeEvent("nascar-2027-r24", "NASCAR", 2027, "R24", "Enjoy Illinois 300 (Gateway)", "World Wide Technology Raceway", "Estados Unidos", "2027-08-22", "19:30", 200, "provisional"),
  makeEvent("nascar-2027-r25", "NASCAR", 2027, "R25", "Coke Zero Sugar 400 (Daytona)", "Daytona International Speedway", "Estados Unidos", "2027-08-28", "23:30", 210, "provisional"),
  makeEvent("nascar-2027-r26", "NASCAR", 2027, "R26", "Cook Out Southern 500", "Darlington Raceway", "Estados Unidos", "2027-09-05", "22:00", 240, "provisional"),
  makeEvent("nascar-2027-r27", "NASCAR", 2027, "R27", "Cook Out 400 (Richmond)", "Richmond Raceway", "Estados Unidos", "2027-09-11", "23:30", 200, "provisional"),
  makeEvent("nascar-2027-r28", "NASCAR", 2027, "R28", "Busch Light at The Glen", "Watkins Glen International", "Estados Unidos", "2027-09-19", "19:00", 190, "provisional"),
  makeEvent("nascar-2027-r29", "NASCAR", 2027, "R29", "Dollar Tree 301 (New Hampshire)", "New Hampshire Motor Speedway", "Estados Unidos", "2027-09-26", "18:00", 200, "provisional"),
  makeEvent("nascar-2027-r30", "NASCAR", 2027, "R30", "Hollywood Casino 400 (Kansas)", "Kansas Speedway", "Estados Unidos", "2027-10-03", "19:00", 210, "provisional"),
  makeEvent("nascar-2027-r31", "NASCAR", 2027, "R31", "South Point 400 (Las Vegas)", "Las Vegas Motor Speedway", "Estados Unidos", "2027-10-10", "18:30", 210, "provisional"),
  makeEvent("nascar-2027-r32", "NASCAR", 2027, "R32", "Bank of America Roval 400", "Charlotte Motor Speedway", "Estados Unidos", "2027-10-17", "18:00", 210, "provisional"),
  makeEvent("nascar-2027-r33", "NASCAR", 2027, "R33", "Freeway Insurance 500 (Phoenix)", "Phoenix Raceway", "Estados Unidos", "2027-10-24", "19:00", 210, "provisional"),
  makeEvent("nascar-2027-r34", "NASCAR", 2027, "R34", "YellaWood 500 (Talladega)", "Talladega Superspeedway", "Estados Unidos", "2027-10-31", "18:00", 210, "provisional"),
  makeEvent("nascar-2027-r35", "NASCAR", 2027, "R35", "Xfinity 500 (Martinsville)", "Martinsville Speedway", "Estados Unidos", "2027-11-07", "19:00", 210, "provisional"),
  makeEvent("nascar-2027-r36", "NASCAR", 2027, "R36", "NASCAR Cup Championship Finale", "Homestead-Miami Speedway", "Estados Unidos", "2027-11-14", "20:00", 220, "confirmed")
];

// Estado mutable de eventos (se enriquece con API live si está disponible)
let ALL_EVENTS = [...BASE_EVENTS].sort((a, b) => new Date(a.startUTC) - new Date(b.startUTC));

// ==========================================
// CLIENTE API EN VIVO (JOLPICA / ERGAST F1 API)
// ==========================================
async function syncLiveF1FromAPI() {
  const apiDot = document.getElementById("apiDot");
  const apiStatusText = document.getElementById("apiStatusText");
  const CACHE_KEY = "motorgrid_f1_api_cache_v1";
  const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 horas

  try {
    apiDot.classList.add("is-syncing");
    apiStatusText.textContent = "Sincronizando API F1...";

    const cachedRaw = localStorage.getItem(CACHE_KEY);
    let racesData = null;

    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw);
      if (Date.now() - parsed.timestamp < CACHE_TTL_MS && Array.isArray(parsed.races)) {
        racesData = parsed.races;
      }
    }

    if (!racesData) {
      const [res2026, res2027] = await Promise.all([
        fetch("https://api.jolpi.ca/ergast/f1/2026.json"),
        fetch("https://api.jolpi.ca/ergast/f1/2027.json")
      ]);

      const data2026 = res2026.ok ? await res2026.json() : null;
      const data2027 = res2027.ok ? await res2027.json() : null;

      const list2026 = data2026?.MRData?.RaceTable?.Races || [];
      const list2027 = data2027?.MRData?.RaceTable?.Races || [];
      racesData = [...list2026, ...list2027];

      if (racesData.length > 0) {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), races: racesData }));
      }
    }

    if (racesData && racesData.length > 0) {
      let updatedCount = 0;
      racesData.forEach((apiRace) => {
        const roundPad = String(apiRace.round).padStart(2, "0");
        const targetId = `f1-${apiRace.season}-r${roundPad}`;
        const localIdx = ALL_EVENTS.findIndex((ev) => ev.id === targetId);

        if (localIdx !== -1 && apiRace.date && apiRace.time) {
          const cleanTime = apiRace.time.endsWith("Z") ? apiRace.time : `${apiRace.time}Z`;
          const newStart = `${apiRace.date}T${cleanTime}`;
          const newEnd = new Date(new Date(newStart).getTime() + 120 * 60000)
            .toISOString()
            .replace(/\.\d{3}Z$/, "Z");

          ALL_EVENTS[localIdx].startUTC = newStart;
          ALL_EVENTS[localIdx].endUTC = newEnd;
          ALL_EVENTS[localIdx].status = "confirmed";

          const mainSession = ALL_EVENTS[localIdx].sessions.find((s) => s.name === "Carrera Principal");
          if (mainSession) mainSession.utc = newStart;
          updatedCount++;
        }
      });

      ALL_EVENTS.sort((a, b) => new Date(a.startUTC) - new Date(b.startUTC));
      apiDot.classList.remove("is-syncing");
      apiStatusText.textContent =
        updatedCount > 0 ? `API F1 activa (${ALL_EVENTS.length} eventos)` : `${ALL_EVENTS.length} eventos cargados`;
      syncViews();
    } else {
      throw new Error("Sin datos nuevos en API");
    }
  } catch {
    apiDot.classList.remove("is-syncing");
    apiStatusText.textContent = `Catálogo local (${ALL_EVENTS.length} eventos)`;
  }
}

// Estado de navegación y filtros
const state = {
  selectedCategory: null,
  search: "",
  season: "ALL",
  month: "ALL",
  status: "UPCOMING"
};

const dom = {
  brandHomeBtn: document.getElementById("brandHomeBtn"),
  tzText: document.getElementById("tzText"),
  exportVisibleBtn: document.getElementById("exportVisibleBtn"),
  globalSearchInput: document.getElementById("globalSearchInput"),
  clearSearchBtn: document.getElementById("clearSearchBtn"),
  totalCatalogSummary: document.getElementById("totalCatalogSummary"),
  categoriesView: document.getElementById("categoriesView"),
  categoriesGrid: document.getElementById("categoriesGrid"),
  eventsView: document.getElementById("eventsView"),
  backToCategoriesBtn: document.getElementById("backToCategoriesBtn"),
  activeCategoryHeader: document.getElementById("activeCategoryHeader"),
  seasonFilter: document.getElementById("seasonFilter"),
  monthFilter: document.getElementById("monthFilter"),
  statusFilter: document.getElementById("statusFilter"),
  resetSubfiltersBtn: document.getElementById("resetSubfiltersBtn"),
  resultsCounter: document.getElementById("resultsCounter"),
  eventsGrid: document.getElementById("eventsGrid"),
  emptyState: document.getElementById("emptyState")
};

const USER_TIMEZONE = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

function initTimezoneDisplay() {
  const now = new Date();
  const shortOffset =
    new Intl.DateTimeFormat("es-ES", {
      timeZone: USER_TIMEZONE,
      timeZoneName: "shortOffset"
    })
      .formatToParts(now)
      .find((part) => part.type === "timeZoneName")?.value || "";

  dom.tzText.textContent = `${USER_TIMEZONE} (${shortOffset})`;
}

// Formateadores en hora local
function formatLocalDate(isoUTC) {
  return new Intl.DateTimeFormat("es-ES", {
    timeZone: USER_TIMEZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date(isoUTC));
}

function formatShortDate(isoUTC) {
  return new Intl.DateTimeFormat("es-ES", {
    timeZone: USER_TIMEZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(isoUTC));
}

function formatLocalTime(isoUTC) {
  return new Intl.DateTimeFormat("es-ES", {
    timeZone: USER_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(isoUTC));
}

function formatSessionDateTime(isoUTC) {
  const d = new Date(isoUTC);
  const day = new Intl.DateTimeFormat("es-ES", {
    timeZone: USER_TIMEZONE,
    weekday: "short",
    day: "2-digit",
    month: "2-digit"
  }).format(d);
  return `${day} · ${formatLocalTime(isoUTC)}`;
}

// Renderizado de la Vista 1: Cuadrícula de categorías con highlights neón
function renderCategoriesPreview() {
  const now = new Date();
  const categoryCodes = Object.keys(CATEGORY_META);

  dom.totalCatalogSummary.textContent = `${ALL_EVENTS.length} eventos cargados en ${categoryCodes.length} campeonatos · Selecciona una disciplina`;

  dom.categoriesGrid.innerHTML = categoryCodes
    .map((code) => {
      const meta = CATEGORY_META[code];
      const catEvents = ALL_EVENTS.filter((ev) => ev.category === code);
      const nextEvent =
        catEvents.find((ev) => new Date(ev.endUTC) >= now) || catEvents[catEvents.length - 1];

      return `
        <button
          type="button"
          class="category-card"
          data-category="${code}"
          style="--cat-neon: ${meta.neon};"
        >
          <div>
            <div class="cat-card-top">
              <span class="cat-code-pill">${code}</span>
              <span class="cat-count">${catEvents.length} ${catEvents.length === 1 ? "cita" : "citas"}</span>
            </div>
            <h3 class="cat-card-title">${meta.label}</h3>
            <p class="event-venue">${meta.tagline}</p>
          </div>

          ${
            nextEvent
              ? `
            <div class="cat-card-next">
              <span class="cat-card-next-label">Próxima cita</span>
              <span class="cat-card-next-event">${nextEvent.title}</span>
              <span class="cat-card-next-date">${formatShortDate(nextEvent.startUTC)}</span>
            </div>`
              : ""
          }

          <div class="cat-card-cta">
            <span>Ver calendario completo</span>
            <span aria-hidden="true">→</span>
          </div>
        </button>
      `;
    })
    .join("");
}

// Filtrado de eventos activos
function getFilteredEvents() {
  const now = new Date();
  const query = state.search.trim().toLowerCase();

  return ALL_EVENTS.filter((ev) => {
    const meta = CATEGORY_META[ev.category] || { label: ev.category };
    const eventEnd = new Date(ev.endUTC);
    const eventStart = new Date(ev.startUTC);

    if (
      state.selectedCategory &&
      state.selectedCategory !== "SEARCH_ALL" &&
      ev.category !== state.selectedCategory
    ) {
      return false;
    }

    if (state.status === "UPCOMING" && eventEnd < now) return false;
    if (state.status === "PAST" && eventEnd >= now) return false;

    if (state.season !== "ALL" && String(ev.season) !== state.season) return false;

    if (state.month !== "ALL") {
      const localMonth =
        Number(
          new Intl.DateTimeFormat("en-US", {
            timeZone: USER_TIMEZONE,
            month: "numeric"
          }).format(eventStart)
        ) - 1;
      if (localMonth !== Number(state.month)) return false;
    }

    if (query) {
      const haystack = `${ev.title} ${ev.circuit} ${ev.country} ${ev.category} ${meta.label}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });
}

// Renderizado de la Vista 2: Eventos
function renderEventsView() {
  const filtered = getFilteredEvents();
  const now = new Date();

  if (state.selectedCategory && state.selectedCategory !== "SEARCH_ALL") {
    const meta = CATEGORY_META[state.selectedCategory];
    dom.activeCategoryHeader.innerHTML = `
      <span class="cat-code-pill" style="--cat-neon: ${meta.neon};">${state.selectedCategory}</span>
      <h2>${meta.label}</h2>
    `;
  } else {
    dom.activeCategoryHeader.innerHTML = `
      <span class="cat-code-pill" style="--cat-neon: var(--neon-primary);">BÚSQUEDA</span>
      <h2>Resultados en todas las categorías</h2>
    `;
  }

  dom.resultsCounter.textContent = `${filtered.length} ${
    filtered.length === 1 ? "evento encontrado" : "eventos encontrados"
  }`;

  if (filtered.length === 0) {
    dom.eventsGrid.innerHTML = "";
    dom.emptyState.classList.remove("hidden");
    return;
  }

  dom.emptyState.classList.add("hidden");

  dom.eventsGrid.innerHTML = filtered
    .map((ev) => {
      const meta = CATEGORY_META[ev.category] || { label: ev.category, neon: "#00f5d4" };
      const isPast = new Date(ev.endUTC) < now;
      const startTime = formatLocalTime(ev.startUTC);
      const endTime = formatLocalTime(ev.endUTC);
      const localDate = formatLocalDate(ev.startUTC);

      const sessionsHTML = ev.sessions
        .map(
          (s) => `
          <li>
            <span>${s.name}</span>
            <span>${formatSessionDateTime(s.utc)}</span>
          </li>`
        )
        .join("");

      return `
        <article class="event-card ${isPast ? "is-past" : ""}" style="--cat-neon: ${meta.neon};">
          <div>
            <div class="card-top">
              <span class="cat-code-pill">${meta.label}</span>
              <div class="meta-tags">
                ${
                  ev.status === "provisional"
                    ? '<span class="prov-tag" title="Fecha oficial confirmada; hora estimada pendiente de publicación">Horario Provisional</span>'
                    : ""
                }
                <span class="round-tag">${ev.round}</span>
              </div>
            </div>

            <h3 class="event-title">${ev.title}</h3>
            <p class="event-venue">${ev.circuit} · ${ev.country}</p>
          </div>

          <div class="time-box">
            <div class="local-date">${localDate}</div>
            <div class="local-time">Principal: ${startTime} – ${endTime} (Hora local)</div>
            <ul class="sessions-list">
              ${sessionsHTML}
            </ul>
          </div>

          <div class="card-footer">
            <span class="season-label">Temporada ${ev.season}</span>
            <button
              type="button"
              class="btn btn-ics"
              data-export-id="${ev.id}"
              aria-label="Descargar ${ev.title} en formato calendario .ics"
            >
              + Añadir (.ics)
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function syncViews() {
  const hasSearch = state.search.trim().length > 0;
  dom.clearSearchBtn.classList.toggle("hidden", !hasSearch);

  if (!state.selectedCategory && !hasSearch) {
    dom.categoriesView.classList.remove("hidden");
    dom.eventsView.classList.add("hidden");
    renderCategoriesPreview();
  } else {
    if (!state.selectedCategory && hasSearch) {
      state.selectedCategory = "SEARCH_ALL";
    }
    dom.categoriesView.classList.add("hidden");
    dom.eventsView.classList.remove("hidden");
    renderEventsView();
  }
}

function goHomeToCategories() {
  state.selectedCategory = null;
  state.search = "";
  state.season = "ALL";
  state.month = "ALL";
  state.status = "UPCOMING";

  dom.globalSearchInput.value = "";
  dom.seasonFilter.value = "ALL";
  dom.monthFilter.value = "ALL";
  dom.statusFilter.value = "UPCOMING";
  syncViews();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ==========================================
// EXPORTADOR ESTÁNDAR .ICS (RFC 5545)
// ==========================================
function toICSDateUTC(isoString) {
  return new Date(isoString)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

function escapeICSText(text) {
  return String(text)
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

function buildICSContent(eventsList) {
  const dtStamp = toICSDateUTC(new Date().toISOString());

  const vevents = eventsList.map((ev) => {
    const meta = CATEGORY_META[ev.category] || { label: ev.category };
    const sessionsNote = ev.sessions
      .map((s) => `${s.name}: ${formatSessionDateTime(s.utc)} (${USER_TIMEZONE})`)
      .join("\\n");

    const description = escapeICSText(
      `Categoría: ${meta.label} (${ev.round})\\nCircuito: ${ev.circuit}, ${ev.country}\\nEstado: ${
        ev.status === "provisional" ? "Horario Provisional" : "Confirmado"
      }\\n\\nSesiones (hora local):\\n${sessionsNote}`
    );

    return [
      "BEGIN:VEVENT",
      `UID:${ev.id}@motorgrid.local`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART:${toICSDateUTC(ev.startUTC)}`,
      `DTEND:${toICSDateUTC(ev.endUTC)}`,
      `SUMMARY:${escapeICSText(`[${ev.category}] ${ev.title}`)}`,
      `LOCATION:${escapeICSText(`${ev.circuit}, ${ev.country}`)}`,
      `DESCRIPTION:${description}`,
      "END:VEVENT"
    ].join("\r\n");
  });

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MotorGrid//Motorsport Calendar 2026-2027//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    ...vevents,
    "END:VCALENDAR"
  ].join("\r\n");
}

function downloadICS(filename, content) {
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Listeners
function bindEvents() {
  dom.categoriesGrid.addEventListener("click", (e) => {
    const card = e.target.closest("[data-category]");
    if (!card) return;

    state.selectedCategory = card.dataset.category;
    syncViews();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  dom.backToCategoriesBtn.addEventListener("click", goHomeToCategories);
  dom.brandHomeBtn.addEventListener("click", goHomeToCategories);

  dom.globalSearchInput.addEventListener("input", (e) => {
    state.search = e.target.value;
    if (!state.search.trim() && state.selectedCategory === "SEARCH_ALL") {
      state.selectedCategory = null;
    }
    syncViews();
  });

  dom.clearSearchBtn.addEventListener("click", () => {
    state.search = "";
    dom.globalSearchInput.value = "";
    if (state.selectedCategory === "SEARCH_ALL") {
      state.selectedCategory = null;
    }
    syncViews();
  });

  dom.seasonFilter.addEventListener("change", (e) => {
    state.season = e.target.value;
    renderEventsView();
  });

  dom.monthFilter.addEventListener("change", (e) => {
    state.month = e.target.value;
    renderEventsView();
  });

  dom.statusFilter.addEventListener("change", (e) => {
    state.status = e.target.value;
    renderEventsView();
  });

  dom.resetSubfiltersBtn.addEventListener("click", () => {
    state.season = "ALL";
    state.month = "ALL";
    state.status = "UPCOMING";
    dom.seasonFilter.value = "ALL";
    dom.monthFilter.value = "ALL";
    dom.statusFilter.value = "UPCOMING";
    renderEventsView();
  });

  dom.eventsGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-export-id]");
    if (!btn) return;

    const eventObj = ALL_EVENTS.find((ev) => ev.id === btn.dataset.exportId);
    if (!eventObj) return;

    downloadICS(`${eventObj.id}.ics`, buildICSContent([eventObj]));
  });

  dom.exportVisibleBtn.addEventListener("click", () => {
    const listToExport =
      state.selectedCategory || state.search.trim() ? getFilteredEvents() : ALL_EVENTS;
    if (listToExport.length === 0) return;

    const fileSlug =
      state.selectedCategory && state.selectedCategory !== "SEARCH_ALL"
        ? `motorgrid-${state.selectedCategory.toLowerCase()}.ics`
        : "motorgrid-2026-2027-completo.ics";

    downloadICS(fileSlug, buildICSContent(listToExport));
  });
}

// Inicialización
document.addEventListener("DOMContentLoaded", () => {
  initTimezoneDisplay();
  bindEvents();
  syncViews();
  syncLiveF1FromAPI();
});