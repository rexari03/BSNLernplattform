import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cpu,
  Globe,
  Layers,
  Network,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Router,
  Server,
  ShieldCheck,
} from 'lucide-react';
import type { LabProps } from '../types/course';

type NetworkTab = 'osi' | 'metrics' | 'ipv4-arp' | 'ipv6-tcp';
type DeviceType = 'hub' | 'switch' | 'router';
type EncodingType = 'nrz' | 'manchester' | '8b10b' | '64b66b';

interface OsiLayerSpec {
  layer: number;
  osiName: string;
  tcpipName: string;
  pdu: string;
  headerSummary: string;
  details: string;
  tokens: { label: string; kind: 'header' | 'payload' | 'trailer' | 'bits' }[];
}

const OSI_LAYERS_DESC: OsiLayerSpec[] = [
  {
    layer: 7,
    osiName: '7. Application (Anwendung)',
    tcpipName: 'Anwendungsschicht',
    pdu: 'Data (HTTP-Anfrage)',
    headerSummary: 'GET /index.html HTTP/1.1',
    details: 'Stellt Anwendungsprotokolle (HTTP, DNS, SMTP, FTP) für Benutzerprogramme bereit.',
    tokens: [{ label: 'Data (HTTP)', kind: 'payload' }],
  },
  {
    layer: 6,
    osiName: '6. Presentation (Darstellung)',
    tcpipName: 'Anwendungsschicht',
    pdu: 'Data (UTF-8 / kodiert)',
    headerSummary: 'Zeichensatz UTF-8, ggf. TLS-Verschlüsselung',
    details: 'Regelt Syntax, Semantik, Zeichensatzkodierung (ASCII/Unicode) und Datenformate.',
    tokens: [{ label: 'Data (UTF-8)', kind: 'payload' }],
  },
  {
    layer: 5,
    osiName: '5. Session (Sitzung)',
    tcpipName: 'Anwendungsschicht',
    pdu: 'Data (Sitzungskontext)',
    headerSummary: 'Dialogsteuerung & Wiederaufsetzpunkte',
    details: 'Steuert Sitzungsaufbau, Dialogkontrolle und Synchronisation zwischen Endpunkten.',
    tokens: [{ label: 'Session | Data', kind: 'payload' }],
  },
  {
    layer: 4,
    osiName: '4. Transport (Transport)',
    tcpipName: 'Transportschicht',
    pdu: 'TCP-Segment',
    headerSummary: 'Src-Port: 51432 · Dst-Port: 80 · Seq/Ack',
    details: 'Prozess-zu-Prozess-Transport über Ports, Segmentierung und zuverlässige Zustellung (TCP/UDP).',
    tokens: [
      { label: 'TCP-Header', kind: 'header' },
      { label: 'Data', kind: 'payload' },
    ],
  },
  {
    layer: 3,
    osiName: '3. Network (Vermittlung)',
    tcpipName: 'Internetschicht',
    pdu: 'IPv4-Paket (Datagramm)',
    headerSummary: 'Src-IP: 192.168.178.107 · Dst-IP: 93.184.216.34 · TTL: 64',
    details: 'Logische Ende-zu-Ende-Adressierung (IP) und Wegfindung (Routing) über Netzgrenzen hinweg.',
    tokens: [
      { label: 'IP-Header', kind: 'header' },
      { label: 'TCP', kind: 'header' },
      { label: 'Data', kind: 'payload' },
    ],
  },
  {
    layer: 2,
    osiName: '2. Data Link (Sicherung)',
    tcpipName: 'Netzzugangsschicht',
    pdu: 'Ethernet-Frame (Rahmen)',
    headerSummary: 'Dst-MAC: 48:7f:80:25:ba:8d · Src-MAC: 00:15:c5:60:7c:8a · CRC-32 FCS',
    details: 'LLC (Rahmenbildung, CRC-32) + MAC (Hardwareadressen, Medienzugriff CSMA/CD bzw. CSMA/CA).',
    tokens: [
      { label: 'MAC-Header', kind: 'header' },
      { label: 'IP', kind: 'header' },
      { label: 'TCP', kind: 'header' },
      { label: 'Data', kind: 'payload' },
      { label: 'FCS (CRC)', kind: 'trailer' },
    ],
  },
  {
    layer: 1,
    osiName: '1. Physical (Bitübertragung)',
    tcpipName: 'Netzzugangsschicht',
    pdu: 'Bitstrom / Leitungssignal',
    headerSummary: 'Physische Signale (z. B. Manchester-Flankenwechsel / Lichtimpulse)',
    details: 'Überträgt rohe Bits elektrisch, optisch oder per Funk; definiert Stecker, Pegel und Leitungscodierung.',
    tokens: [{ label: '01001000 01010100 01010100 01010000 ... (Manchester-Signal)', kind: 'bits' }],
  },
];

const DEVICE_INFO: Record<
  DeviceType,
  { name: string; layer: number; address: string; collision: string; behavior: string }
> = {
  hub: {
    name: 'Repeater / Hub',
    layer: 1,
    address: 'Keine (kennt nur elektrische/optische Signale)',
    collision: 'Alle Ports bilden eine einzige gemeinsame Kollisionsdomäne',
    behavior: 'Verstärkt ankommende Bit-Signale und sendet sie blind an alle anderen Ports weiter.',
  },
  switch: {
    name: 'Bridge / Switch',
    layer: 2,
    address: 'MAC-Adresse (6 Byte, lernt Ports in der MAC-Tabelle)',
    collision: 'Trennt Kollisionsdomänen — jeder Switch-Port ist eine eigene Kollisionsdomäne',
    behavior: 'Liest den Ethernet-Frame bis zur Ziel-MAC-Adresse, prüft CRC und leitet gezielt nur an den Ziel-Port weiter.',
  },
  router: {
    name: 'Router',
    layer: 3,
    address: 'IP-Adresse (32 Bit IPv4, Routingtabelle mit Longest Prefix Match)',
    collision: 'Trennt sowohl Kollisions- als auch Broadcast-Domänen (verbindet verschiedene IP-Netze)',
    behavior:
      'Entfernt den alten Layer-2-Frame, liest die Ziel-IP, senkt TTL um 1, sucht den Next-Hop und verpackt das IP-Paket in einen neuen Layer-2-Frame.',
  },
};

const ENCODING_META: Record<
  EncodingType,
  { label: string; efficiency: number; baudFactor: number; desc: string }
> = {
  nrz: {
    label: 'NRZ / Ideal (100 %)',
    efficiency: 1,
    baudFactor: 1,
    desc: '1 Signalzustand pro Bit — keine eingebettete Taktrückgewinnung bei langen 0/1-Folgen.',
  },
  manchester: {
    label: 'Manchester (50 %)',
    efficiency: 0.5,
    baudFactor: 2,
    desc: 'Jedes Bit hat einen Flankenwechsel in der Bitmitte (0 = tief→hoch, 1 = hoch→tief) → doppelte Baudrate.',
  },
  '8b10b': {
    label: '8b/10b (80 %)',
    efficiency: 0.8,
    baudFactor: 1.25,
    desc: '8 Nutzbits werden auf 10 Leitungssymbole abgebildet (20 % Overhead für Gleichstromfreiheit & Takt).',
  },
  '64b66b': {
    label: '64b/66b (96,97 %)',
    efficiency: 64 / 66,
    baudFactor: 66 / 64,
    desc: 'Gigabit-/10G-Ethernet: 2 Sync-Bits pro 64 Nutzbits → nur 3,03 % Overhead bei sicherer Synchronisation.',
  },
};

const MANCHESTER_SAMPLE_BITS = ['0', '1', '0', '0', '1', '0', '1', '1'];

function parseIpv4(str: string): number[] | null {
  const parts = str.trim().split('.');
  if (parts.length !== 4) return null;
  const nums = parts.map((p) => {
    if (!/^\d+$/.test(p)) return NaN;
    return Number(p);
  });
  if (nums.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return null;
  return nums;
}

function ipBytesToUint32(bytes: number[]): number {
  return (((bytes[0] << 24) >>> 0) + (bytes[1] << 16) + (bytes[2] << 8) + bytes[3]) >>> 0;
}

function uint32ToIpString(val: number): string {
  return [
    (val >>> 24) & 255,
    (val >>> 16) & 255,
    (val >>> 8) & 255,
    val & 255,
  ].join('.');
}

function uint32ToBinary32(val: number): string {
  return (val >>> 0).toString(2).padStart(32, '0');
}

function isPrivateIpv4(bytes: number[]): string {
  if (bytes[0] === 10) return 'Privat (RFC 1918: 10.0.0.0/8)';
  if (bytes[0] === 172 && bytes[1] >= 16 && bytes[1] <= 31) return 'Privat (RFC 1918: 172.16.0.0/12)';
  if (bytes[0] === 192 && bytes[1] === 168) return 'Privat (RFC 1918: 192.168.0.0/16)';
  if (bytes[0] === 127) return 'Loopback (127.0.0.0/8)';
  return 'Öffentliche IPv4-Adresse';
}

function formatDurationSeconds(sec: number): string {
  if (sec < 0.001) return `${(sec * 1_000_000).toFixed(1)} µs`;
  if (sec < 1) return `${(sec * 1000).toFixed(2)} ms`;
  if (sec < 60) return `${sec.toFixed(2)} s`;
  if (sec < 3600) return `${(sec / 60).toFixed(2)} min`;
  const hours = sec / 3600;
  if (hours < 48) return `${hours.toFixed(2)} h`;
  return `${hours.toFixed(2)} h (${(hours / 24).toFixed(2)} Tage)`;
}

function parseMacBytes(str: string): number[] | null {
  const cleaned = str.trim().replace(/[:-]/g, '');
  if (!/^[0-9a-fA-F]{12}$/.test(cleaned)) return null;
  const bytes: number[] = [];
  for (let i = 0; i < 12; i += 2) {
    bytes.push(parseInt(cleaned.slice(i, i + 2), 16));
  }
  return bytes;
}

function hex2(n: number): string {
  return n.toString(16).toUpperCase().padStart(2, '0');
}

function shortenIpv6(raw: string): { valid: boolean; step1: string; shortened: string; error?: string } {
  const parts = raw.trim().toUpperCase().split(':');
  if (parts.length !== 8 || parts.some((p) => !/^[0-9A-F]{1,4}$/.test(p))) {
    return {
      valid: false,
      step1: '—',
      shortened: '—',
      error: 'Bitte 8 vollständige 16-Bit-Hex-Blöcke eingeben (z. B. ADCF:0005:0000:0000:0000:0000:0600:FEDC).',
    };
  }
  const stripped = parts.map((p) => p.replace(/^0+/, '') || '0');
  const step1 = stripped.join(':');

  // Find longest consecutive run of '0' (length >= 2)
  let bestStart = -1;
  let bestLen = 0;
  let curStart = -1;
  let curLen = 0;
  for (let i = 0; i < stripped.length; i += 1) {
    if (stripped[i] === '0') {
      if (curStart === -1) curStart = i;
      curLen += 1;
      if (curLen > bestLen) {
        bestStart = curStart;
        bestLen = curLen;
      }
    } else {
      curStart = -1;
      curLen = 0;
    }
  }

  let shortened = step1;
  if (bestLen >= 2) {
    const left = stripped.slice(0, bestStart).join(':');
    const right = stripped.slice(bestStart + bestLen).join(':');
    shortened = `${left}::${right}`;
  }
  return { valid: true, step1, shortened };
}

export const NetworkStackLab: React.FC<LabProps> = ({ initialTab, compact }) => {
  const validTab = (t?: string): NetworkTab => {
    if (t === 'metrics' || t === 'ipv4-arp' || t === 'ipv6-tcp') return t;
    return 'osi';
  };

  const [activeTab, setActiveTab] = useState<NetworkTab>(() => validTab(initialTab));

  useEffect(() => {
    if (initialTab) {
      setActiveTab(validTab(initialTab));
    }
  }, [initialTab]);

  // =========================================================
  // Tab 1: ISO/OSI vs TCP/IP & Devices
  // =========================================================
  const [osiStepIdx, setOsiStepIdx] = useState<number>(0); // 0 = L7 .. 6 = L1
  const [isPlayingOsi, setIsPlayingOsi] = useState<boolean>(false);
  const [selectedDevice, setSelectedDevice] = useState<DeviceType>('router');

  useEffect(() => {
    if (!isPlayingOsi || activeTab !== 'osi') return;
    const timer = window.setInterval(() => {
      setOsiStepIdx((prev) => {
        if (prev >= OSI_LAYERS_DESC.length - 1) {
          setIsPlayingOsi(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1150);
    return () => window.clearInterval(timer);
  }, [isPlayingOsi, activeTab]);

  const currentOsi = OSI_LAYERS_DESC[osiStepIdx];

  // =========================================================
  // Tab 2: Metrics (Bandwidth, Latency, Throughput, RTT, Coding)
  // =========================================================
  const [dataAmount, setDataAmount] = useState<number>(30);
  const [dataUnit, setDataUnit] = useState<'MB' | 'GB' | 'TB'>('TB');
  const [rateMbps, setRateMbps] = useState<number>(100);
  const [distanceKm, setDistanceKm] = useState<number>(80000);
  const [speedKmPerSec, setSpeedKmPerSec] = useState<number>(300000);
  const [encoding, setEncoding] = useState<EncodingType>('nrz');
  const [parcelHours, setParcelHours] = useState<number>(72);
  const [activePresetLabel, setActivePresetLabel] = useState<string>('Übung 5 Aufg. 5: 30 TB vs. Paketdienst');

  const applyMetricsPreset = (preset: 'satellite' | 'parcel' | 'coding') => {
    if (preset === 'satellite') {
      setDistanceKm(80000); // 2 * 40.000 km
      setSpeedKmPerSec(300000);
      setDataAmount(10);
      setDataUnit('MB');
      setRateMbps(50);
      setEncoding('nrz');
      setParcelHours(0);
      setActivePresetLabel('Übung 5 Aufg. 4: Geostationärer Satellit (2 × 40.000 km = 80.000 km)');
    } else if (preset === 'parcel') {
      setDataAmount(30);
      setDataUnit('TB');
      setRateMbps(100);
      setDistanceKm(500);
      setSpeedKmPerSec(200000);
      setEncoding('nrz');
      setParcelHours(72);
      setActivePresetLabel('Übung 5 Aufg. 5: 30 TB über 100 MBit/s (66,67 h) vs. Paketdienst (72 h)');
    } else {
      setDataAmount(1);
      setDataUnit('GB');
      setRateMbps(1000);
      setDistanceKm(10);
      setSpeedKmPerSec(200000);
      setEncoding('manchester');
      setParcelHours(0);
      setActivePresetLabel('Codierungs-Vergleich: Manchester (50 %) vs. 64b/66b (96,97 %)');
    }
  };

  const metricsCalc = useMemo(() => {
    const unitExponent = dataUnit === 'MB' ? 1e6 : dataUnit === 'GB' ? 1e9 : 1e12;
    const totalBytes = dataAmount * unitExponent;
    const totalBits = totalBytes * 8;
    const encMeta = ENCODING_META[encoding];
    const effectiveRateBps = rateMbps * 1e6 * encMeta.efficiency;
    const baudRateMBaud = rateMbps * encMeta.baudFactor;

    const transmissionSec = effectiveRateBps > 0 ? totalBits / effectiveRateBps : 0;
    const propagationSec = speedKmPerSec > 0 ? distanceKm / speedKmPerSec : 0;
    const rttSec = 2 * propagationSec;
    const totalSec = propagationSec + transmissionSec;

    const parcelSec = parcelHours > 0 ? parcelHours * 3600 : 0;
    const parcelThroughputMbps = parcelSec > 0 ? totalBits / parcelSec / 1e6 : 0;

    return {
      totalBits,
      effectiveRateMbps: effectiveRateBps / 1e6,
      baudRateMBaud,
      transmissionSec,
      propagationSec,
      rttSec,
      totalSec,
      parcelThroughputMbps,
      encMeta,
    };
  }, [dataAmount, dataUnit, rateMbps, distanceKm, speedKmPerSec, encoding, parcelHours]);

  // =========================================================
  // Tab 3: IPv4 / CIDR, Routing & ARP Simulator
  // =========================================================
  const [ipInput, setIpInput] = useState<string>('192.168.178.107');
  const [cidr, setCidr] = useState<number>(24);
  const [destIpInput, setDestIpInput] = useState<string>('93.184.216.34');

  const parsedHostIp = useMemo(() => parseIpv4(ipInput), [ipInput]);
  const parsedDestIp = useMemo(() => parseIpv4(destIpInput), [destIpInput]);

  const subnetCalc = useMemo(() => {
    const bytes = parsedHostIp ?? [192, 168, 178, 107];
    const ipInt = ipBytesToUint32(bytes);
    const maskInt = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
    const netInt = (ipInt & maskInt) >>> 0;
    const broadcastInt = (netInt | (~maskInt >>> 0)) >>> 0;
    const hostBits = 32 - cidr;
    const totalAddresses = Math.pow(2, hostBits);
    const usableHosts = hostBits >= 2 ? totalAddresses - 2 : 0;

    const firstHost = hostBits >= 2 ? uint32ToIpString((netInt + 1) >>> 0) : uint32ToIpString(netInt);
    const lastHost = hostBits >= 2 ? uint32ToIpString((broadcastInt - 1) >>> 0) : uint32ToIpString(broadcastInt);
    const gatewayInt = hostBits >= 2 ? (netInt + 1) >>> 0 : netInt;
    const neighborInt = hostBits >= 2 && ((netInt + 25) >>> 0) !== ipInt ? (netInt + 25) >>> 0 : (netInt + 2) >>> 0;

    return {
      isValid: parsedHostIp !== null,
      bytes,
      ipInt,
      maskInt,
      netInt,
      broadcastInt,
      maskStr: uint32ToIpString(maskInt),
      netStr: uint32ToIpString(netInt),
      broadcastStr: uint32ToIpString(broadcastInt),
      firstHost,
      lastHost,
      usableHosts,
      gatewayStr: uint32ToIpString(gatewayInt),
      neighborStr: uint32ToIpString(neighborInt),
      ipBin: uint32ToBinary32(ipInt),
      maskBin: uint32ToBinary32(maskInt),
      netBin: uint32ToBinary32(netInt),
      scopeLabel: isPrivateIpv4(bytes),
    };
  }, [parsedHostIp, cidr]);

  const routingAndArp = useMemo(() => {
    const destBytes = parsedDestIp ?? [93, 184, 216, 34];
    const destInt = ipBytesToUint32(destBytes);
    const destStr = uint32ToIpString(destInt);

    const routes = [
      {
        id: 'local',
        prefix: `${subnetCalc.netStr}/${cidr}`,
        netInt: subnetCalc.netInt,
        prefixLen: cidr,
        nextHop: 'Direkt (on-link)',
        iface: 'eno1',
        nextHopIp: destStr,
        nextHopMac: 'b8:27:eb:11:42:9f',
      },
      {
        id: 'vpn',
        prefix: '10.10.0.0/16',
        netInt: ipBytesToUint32([10, 10, 0, 0]),
        prefixLen: 16,
        nextHop: `via ${subnetCalc.gatewayStr} (VPN-Gateway)`,
        iface: 'eno1',
        nextHopIp: subnetCalc.gatewayStr,
        nextHopMac: '48:7f:80:25:ba:8d',
      },
      {
        id: 'default',
        prefix: '0.0.0.0/0',
        netInt: 0,
        prefixLen: 0,
        nextHop: `default via ${subnetCalc.gatewayStr}`,
        iface: 'eno1',
        nextHopIp: subnetCalc.gatewayStr,
        nextHopMac: '48:7f:80:25:ba:8d',
      },
    ];

    const matching = routes.filter((r) => {
      if (r.prefixLen === 0) return true;
      const m = (0xffffffff << (32 - r.prefixLen)) >>> 0;
      return ((destInt & m) >>> 0) === r.netInt;
    });

    matching.sort((a, b) => b.prefixLen - a.prefixLen);
    const winner = matching[0];
    const isSameLan = winner.id === 'local';

    return {
      isDestValid: parsedDestIp !== null,
      destStr,
      routes,
      winner,
      isSameLan,
    };
  }, [parsedDestIp, subnetCalc, cidr]);

  const applyIpPreset = (ip: string, prefix: number, dest: string) => {
    setIpInput(ip);
    setCidr(prefix);
    setDestIpInput(dest);
  };

  // =========================================================
  // Tab 4: IPv6 / EUI-64 / NDP & TCP Handshake Stepper
  // =========================================================
  const [macInput, setMacInput] = useState<string>('00-12-7F-EB-6B-40');
  const [ipv6FullInput, setIpv6FullInput] = useState<string>('ADCF:0005:0000:0000:0000:0000:0600:FEDC');
  const [tcpStep, setTcpStep] = useState<number>(0);
  const [clientIsn, setClientIsn] = useState<number>(1000);
  const [serverIsn, setServerIsn] = useState<number>(5000);

  const eui64Calc = useMemo(() => {
    const bytes = parseMacBytes(macInput);
    if (!bytes) return null;
    const inserted = [bytes[0], bytes[1], bytes[2], 0xff, 0xfe, bytes[3], bytes[4], bytes[5]];
    const flippedFirst = bytes[0] ^ 0x02;
    const eui = [flippedFirst, bytes[1], bytes[2], 0xff, 0xfe, bytes[3], bytes[4], bytes[5]];
    const g1 = `${hex2(eui[0])}${hex2(eui[1])}`;
    const g2 = `${hex2(eui[2])}${hex2(eui[3])}`;
    const g3 = `${hex2(eui[4])}${hex2(eui[5])}`;
    const g4 = `${hex2(eui[6])}${hex2(eui[7])}`;
    const linkLocal = `FE80::${g1}:${g2}:${g3}:${g4}`;
    // Solicited Node Multicast uses last 24 bits: eui[5], eui[6], eui[7]
    const solNodeIp = `FF02::1:FF${hex2(eui[5])}:${hex2(eui[6])}${hex2(eui[7])}`;
    const solNodeMac = `33:33:FF:${hex2(eui[5])}:${hex2(eui[6])}:${hex2(eui[7])}`;
    return {
      firstBefore: hex2(bytes[0]),
      firstAfter: hex2(flippedFirst),
      insertedStr: inserted.map(hex2).join('-'),
      euiStr: eui.map(hex2).join('-'),
      linkLocal,
      solNodeIp,
      solNodeMac,
    };
  }, [macInput]);

  const ipv6ShortResult = useMemo(() => shortenIpv6(ipv6FullInput), [ipv6FullInput]);

  const tcpSteps = useMemo(() => {
    const x = clientIsn;
    const y = serverIsn;
    return [
      {
        title: '1. Verbindungsaufbau: SYN (Client → Server)',
        dir: 'c2s' as const,
        flags: ['SYN'],
        seq: x,
        ack: 0,
        payload: 0,
        state: 'SYN-SENT',
        note: `Client wählt zufällige Initial Sequence Number (ISN) x = ${x} und sendet SYN=1. Keine Nutzdaten, aber SYN verbraucht 1 Phantom Byte.`,
      },
      {
        title: '2. Antwort: SYN-ACK (Server → Client)',
        dir: 's2c' as const,
        flags: ['SYN', 'ACK'],
        seq: y,
        ack: x + 1,
        payload: 0,
        state: 'SYN-RECEIVED',
        note: `Server wählt eigene ISN y = ${y} und bestätigt Client-SYN wegen des Phantom Bytes mit Ack = x + 1 = ${x + 1}.`,
      },
      {
        title: '3. Abschluss Handshake: ACK (Client → Server)',
        dir: 'c2s' as const,
        flags: ['ACK'],
        seq: x + 1,
        ack: y + 1,
        payload: 0,
        state: 'ESTABLISHED',
        note: `Client bestätigt Server-SYN mit Ack = y + 1 = ${y + 1}. Der 3-Wege-Handshake ist fertig — ab jetzt fließen Nutzdaten!`,
      },
      {
        title: '4. Datenübertragung: 1.460 Bytes Segment (Client → Server)',
        dir: 'c2s' as const,
        flags: ['ACK', 'PSH'],
        seq: x + 1,
        ack: y + 1,
        payload: 1460,
        state: 'ESTABLISHED (Slow Start)',
        note: `Client sendet Bytes ${x + 1}..${x + 1460}. Der Server quittiert im Gegenzug mit Ack = ${x + 1461} (nächstes erwartetes Byte).`,
      },
      {
        title: '5. Abbau einleiten: FIN (Client → Server)',
        dir: 'c2s' as const,
        flags: ['FIN', 'ACK'],
        seq: x + 1461,
        ack: y + 1,
        payload: 0,
        state: 'HALB GESCHLOSSEN',
        note: `Client schließt seine Senderichtung mit FIN=1 (wieder +1 Phantom Byte). Der Server quittiert mit Ack = ${x + 1462} und darf noch Restdaten senden.`,
      },
      {
        title: '6. Gegenrichtung schließen: FIN (Server → Client) + finales ACK',
        dir: 's2c' as const,
        flags: ['FIN', 'ACK'],
        seq: y + 1,
        ack: x + 1462,
        payload: 0,
        state: 'CLOSED',
        note: `Server sendet sein eigenes FIN=1 (Seq = ${y + 1}). Nach dem letzten ACK (Ack = ${y + 2}) des Clients ist die TCP-Verbindung vollständig abgebaut.`,
      },
    ];
  }, [clientIsn, serverIsn]);

  const currentTcp = tcpSteps[tcpStep];

  const renderBinaryBitsSplit = (bin32: string, prefixLen: number) => {
    const octets = [0, 8, 16, 24].map((start) => bin32.slice(start, start + 8));
    let bitIndex = 0;
    return (
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', letterSpacing: '0.02em' }}>
        {octets.map((oct, oIdx) => (
          <React.Fragment key={oIdx}>
            {oIdx > 0 && <span style={{ color: 'var(--code-muted)' }}>.</span>}
            {oct.split('').map((ch) => {
              const isNet = bitIndex < prefixLen;
              bitIndex += 1;
              return (
                <span
                  key={bitIndex}
                  style={{
                    color: isNet ? 'var(--syn-type)' : 'var(--syn-number)',
                    fontWeight: isNet ? 700 : 500,
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </React.Fragment>
        ))}
      </span>
    );
  };

  return (
    <section className="lab-container" aria-label="Netzwerk-Stack, Kenngrößen und IPv4/ARP Labor">
      <div className="lab-header">
        <div className="lab-title-group">
          <div className="lab-title">
            <Network size={18} style={{ color: 'var(--accent)' }} />
            Netzwerk-Stack-, IPv4/IPv6- &amp; TCP-Labor
          </div>
          {!compact && (
            <div className="lab-subtitle">
              ISO/OSI-Kapselung, Bandbreite &amp; Latenz, IPv4/ARP sowie IPv6/EUI-64/NDP &amp; TCP 3-Wege-Handshake
            </div>
          )}
        </div>
        <span className="badge">Kapitel 5 · Interaktives Labor</span>
      </div>

      <div className="lab-tabs" role="tablist" aria-label="Netzwerk-Laborbereiche">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'osi'}
          className={`lab-tab ${activeTab === 'osi' ? 'active' : ''}`}
          onClick={() => setActiveTab('osi')}
        >
          <Layers size={14} />
          1. ISO/OSI vs. TCP/IP
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'metrics'}
          className={`lab-tab ${activeTab === 'metrics' ? 'active' : ''}`}
          onClick={() => setActiveTab('metrics')}
        >
          <Clock size={14} />
          2. Metriken &amp; Codierung
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'ipv4-arp'}
          className={`lab-tab ${activeTab === 'ipv4-arp' ? 'active' : ''}`}
          onClick={() => setActiveTab('ipv4-arp')}
        >
          <Globe size={14} />
          3. IPv4/CIDR &amp; ARP
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'ipv6-tcp'}
          className={`lab-tab ${activeTab === 'ipv6-tcp' ? 'active' : ''}`}
          onClick={() => setActiveTab('ipv6-tcp')}
        >
          <ShieldCheck size={14} />
          4. IPv6/EUI-64 &amp; TCP
        </button>
      </div>

      <div className="lab-body lab-tab-panel" key={activeTab}>
        {/* =======================================================
            TAB 1: ISO/OSI vs TCP/IP Encapsulation & Devices
           ======================================================= */}
        {activeTab === 'osi' && (
          <>
            <div className="lab-controls">
              <button
                type="button"
                className="btn btn-sm"
                disabled={osiStepIdx === 0}
                onClick={() => {
                  setIsPlayingOsi(false);
                  setOsiStepIdx((s) => Math.max(0, s - 1));
                }}
              >
                <ChevronLeft size={14} />
                Schicht hoch
              </button>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => {
                  if (osiStepIdx === OSI_LAYERS_DESC.length - 1) setOsiStepIdx(0);
                  setIsPlayingOsi((p) => !p);
                }}
              >
                {isPlayingOsi ? <Pause size={14} /> : <Play size={14} />}
                {isPlayingOsi ? 'Pause' : 'Kapselung animieren'}
              </button>
              <button
                type="button"
                className="btn btn-sm"
                disabled={osiStepIdx === OSI_LAYERS_DESC.length - 1}
                onClick={() => {
                  setIsPlayingOsi(false);
                  setOsiStepIdx((s) => Math.min(OSI_LAYERS_DESC.length - 1, s + 1));
                }}
              >
                Schicht runter
                <ChevronRight size={14} />
              </button>
              <span style={{ marginLeft: 'auto', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                Aktive Schicht: Layer {currentOsi.layer} ({currentOsi.pdu})
              </span>
            </div>

            <div className="lab-grid-2">
              {/* Left: 7 OSI Layers mapped to 4 TCP/IP Layers */}
              <div className="lab-panel">
                <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.6rem' }}>
                  ISO/OSI (7 Schichten) ↔ TCP/IP-Stack (4 Schichten)
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {OSI_LAYERS_DESC.map((item, idx) => {
                    const isActive = idx === osiStepIdx;
                    const isPassed = idx < osiStepIdx;
                    return (
                      <button
                        key={item.layer}
                        type="button"
                        onClick={() => {
                          setIsPlayingOsi(false);
                          setOsiStepIdx(idx);
                        }}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'minmax(0, 1.3fr) minmax(0, 1fr)',
                          gap: '0.5rem',
                          alignItems: 'center',
                          textAlign: 'left',
                          padding: '0.45rem 0.65rem',
                          borderRadius: 'var(--radius-sm)',
                          border: `1.5px solid ${
                            isActive
                              ? 'var(--accent)'
                              : isPassed
                              ? 'var(--accent-border)'
                              : 'var(--border-subtle)'
                          }`,
                          background: isActive
                            ? 'var(--accent-soft)'
                            : isPassed
                            ? 'var(--bg-surface)'
                            : 'var(--bg-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <span style={{ fontSize: '0.8rem', fontWeight: isActive ? 700 : 600 }}>
                          {item.osiName}
                        </span>
                        <span
                          style={{
                            fontSize: '0.73rem',
                            color: 'var(--text-secondary)',
                            fontFamily: 'var(--font-mono)',
                            textAlign: 'right',
                          }}
                        >
                          TCP/IP: {item.tcpipName}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: Growing Encapsulation Packet + Manchester bits */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minWidth: 0 }}>
                <div className="lab-panel">
                  <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.45rem' }}>
                    Wachsende Dateneinheit (Kapselung bis Layer {currentOsi.layer})
                  </div>
                  <div
                    key={currentOsi.layer}
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: '0.35rem',
                      padding: '0.7rem',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--code-bg)',
                      border: '1.5px solid var(--code-border)',
                    }}
                  >
                    {currentOsi.tokens.map((tok, tIdx) => (
                      <span
                        key={`${currentOsi.layer}-${tok.label}-${tIdx}`}
                        className="token-pop"
                        style={{
                          padding: '0.35rem 0.6rem',
                          borderRadius: 'var(--radius-sm)',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          background:
                            tok.kind === 'payload'
                              ? 'var(--accent-soft)'
                              : tok.kind === 'trailer'
                              ? 'var(--playful-soft)'
                              : tok.kind === 'bits'
                              ? 'var(--info-soft)'
                              : 'var(--warning-soft)',
                          color:
                            tok.kind === 'payload'
                              ? 'var(--syn-type)'
                              : tok.kind === 'trailer'
                              ? 'var(--syn-string)'
                              : tok.kind === 'bits'
                              ? 'var(--syn-keyword)'
                              : 'var(--syn-number)',
                          border: '1px solid var(--code-border)',
                        }}
                      >
                        {tok.label}
                      </span>
                    ))}
                  </div>

                  <div style={{ marginTop: '0.6rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    <strong>PDU:</strong> {currentOsi.pdu} · <strong>Inhalt:</strong>{' '}
                    <code className="inline-code">{currentOsi.headerSummary}</code>
                  </div>
                  <div style={{ marginTop: '0.35rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {currentOsi.details}
                  </div>
                </div>

                {currentOsi.layer === 1 && (
                  <div className="lab-panel reveal-soft">
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.45rem' }}>
                      Manchester-Codierung auf Layer 1 (0 = tief→hoch · 1 = hoch→tief)
                    </div>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: `repeat(${MANCHESTER_SAMPLE_BITS.length}, minmax(0, 1fr))`,
                        gap: '0.3rem',
                      }}
                    >
                      {MANCHESTER_SAMPLE_BITS.map((b, i) => (
                        <div
                          key={i}
                          className="lab-byte-cell data"
                          style={{ padding: '0.35rem 0.2rem' }}
                        >
                          <span style={{ fontWeight: 800 }}>{b}</span>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                            {b === '0' ? 'L → H' : 'H → L'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Network Components L1-L3 */}
                <div className="lab-panel">
                  <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                    Netzkomponenten &amp; Schichten-Zuordnung
                  </div>
                  <div className="lab-controls" style={{ marginBottom: '0.6rem' }}>
                    <button
                      type="button"
                      className={`btn btn-sm ${selectedDevice === 'hub' ? 'btn-primary' : ''}`}
                      onClick={() => setSelectedDevice('hub')}
                    >
                      <Radio size={14} />
                      Repeater / Hub (L1)
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${selectedDevice === 'switch' ? 'btn-primary' : ''}`}
                      onClick={() => setSelectedDevice('switch')}
                    >
                      <Cpu size={14} />
                      Bridge / Switch (L2)
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${selectedDevice === 'router' ? 'btn-primary' : ''}`}
                      onClick={() => setSelectedDevice('router')}
                    >
                      <Router size={14} />
                      Router (L3)
                    </button>
                  </div>
                  <div className="lab-status-banner info" style={{ fontSize: '0.8rem' }}>
                    <div>
                      <strong>
                        {DEVICE_INFO[selectedDevice].name} (OSI-Layer {DEVICE_INFO[selectedDevice].layer}):
                      </strong>{' '}
                      {DEVICE_INFO[selectedDevice].behavior}
                    </div>
                    <div style={{ marginTop: '0.3rem' }}>
                      <strong>Adressierung:</strong> {DEVICE_INFO[selectedDevice].address}
                    </div>
                    <div style={{ marginTop: '0.2rem' }}>
                      <strong>Domänen:</strong> {DEVICE_INFO[selectedDevice].collision}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* =======================================================
            TAB 2: BANDWIDTH, LATENCY, THROUGHPUT, RTT & CODING
           ======================================================= */}
        {activeTab === 'metrics' && (
          <>
            <div className="lab-controls">
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                Vorlesungs- &amp; Übung-5-Presets:
              </span>
              <button type="button" className="btn btn-sm" onClick={() => applyMetricsPreset('satellite')}>
                Satellit 40.000 km → 267 ms
              </button>
              <button type="button" className="btn btn-sm" onClick={() => applyMetricsPreset('parcel')}>
                30 TB: 100 MBit/s vs. Paketdienst
              </button>
              <button type="button" className="btn btn-sm" onClick={() => applyMetricsPreset('coding')}>
                Manchester vs. 64b/66b
              </button>
            </div>

            <div className="lab-status-banner info" style={{ fontSize: '0.82rem' }}>
              <strong>Aktives Szenario:</strong> {activePresetLabel}
            </div>

            <div className="lab-grid-2">
              {/* Sliders & Controls */}
              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                    <label htmlFor="net-data-amount">Datenmenge:</label>
                    <span>
                      {dataAmount} {dataUnit} ({metricsCalc.totalBits.toExponential(2)} Bit)
                    </span>
                  </div>
                  <div className="lab-controls">
                    <input
                      id="net-data-amount"
                      type="range"
                      min={1}
                      max={100}
                      value={dataAmount}
                      onChange={(e) => {
                        setActivePresetLabel('Benutzerdefinierte Parameter');
                        setDataAmount(Number(e.target.value));
                      }}
                      style={{ flex: 1 }}
                    />
                    {(['MB', 'GB', 'TB'] as const).map((u) => (
                      <button
                        key={u}
                        type="button"
                        className={`btn btn-sm ${dataUnit === u ? 'btn-primary' : ''}`}
                        onClick={() => setDataUnit(u)}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                    <label htmlFor="net-rate">Brutto-Datenrate:</label>
                    <span>{rateMbps} MBit/s</span>
                  </div>
                  <input
                    id="net-rate"
                    type="range"
                    min={10}
                    max={10000}
                    step={10}
                    value={rateMbps}
                    onChange={(e) => {
                      setActivePresetLabel('Benutzerdefinierte Parameter');
                      setRateMbps(Number(e.target.value));
                    }}
                    style={{ width: '100%' }}
                  />
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                    <label htmlFor="net-distance">Signalstrecke (Hinweg):</label>
                    <span>{distanceKm.toLocaleString('de-DE')} km</span>
                  </div>
                  <input
                    id="net-distance"
                    type="range"
                    min={1}
                    max={80000}
                    step={100}
                    value={distanceKm}
                    onChange={(e) => {
                      setActivePresetLabel('Benutzerdefinierte Parameter');
                      setDistanceKm(Number(e.target.value));
                    }}
                    style={{ width: '100%' }}
                  />
                  <div className="lab-controls" style={{ marginTop: '0.4rem' }}>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>Ausbreitung v:</span>
                    <button
                      type="button"
                      className={`btn btn-sm ${speedKmPerSec === 300000 ? 'btn-primary' : ''}`}
                      onClick={() => setSpeedKmPerSec(300000)}
                    >
                      Licht / Funk (300.000 km/s)
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${speedKmPerSec === 200000 ? 'btn-primary' : ''}`}
                      onClick={() => setSpeedKmPerSec(200000)}
                    >
                      Glasfaser / Kupfer (200.000 km/s)
                    </button>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                    Leitungscodierung:
                  </div>
                  <div className="lab-controls">
                    {(Object.keys(ENCODING_META) as EncodingType[]).map((enc) => (
                      <button
                        key={enc}
                        type="button"
                        className={`btn btn-sm ${encoding === enc ? 'btn-primary' : ''}`}
                        onClick={() => setEncoding(enc)}
                      >
                        {ENCODING_META[enc].label}
                      </button>
                    ))}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
                    {metricsCalc.encMeta.desc}
                  </div>
                </div>
              </div>

              {/* Calculated Results */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minWidth: 0 }}>
                <div className="lab-grid-2">
                  <div className="lab-panel">
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                      Signalverzögerung (Latenz = s / v)
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent)' }}>
                      {formatDurationSeconds(metricsCalc.propagationSec)}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                      RTT (Hin + Zurück): {formatDurationSeconds(metricsCalc.rttSec)}
                    </div>
                  </div>

                  <div className="lab-panel">
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                      Übertragungsdauer (Daten / Nutzrate)
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem', fontWeight: 800, color: 'var(--playful)' }}>
                      {formatDurationSeconds(metricsCalc.transmissionSec)}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                      Gesamt (Latenz + Transfer): {formatDurationSeconds(metricsCalc.totalSec)}
                    </div>
                  </div>
                </div>

                <div className="lab-mono-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <div>
                    <strong>Effektive Nutzdatenrate:</strong> {metricsCalc.effectiveRateMbps.toFixed(2)} MBit/s (bei{' '}
                    {(metricsCalc.encMeta.efficiency * 100).toFixed(2)} % Codierungseffizienz)
                  </div>
                  <div>
                    <strong>Benötigte Signalfrequenz:</strong> {metricsCalc.baudRateMBaud.toFixed(2)} MBaud (
                    {metricsCalc.encMeta.baudFactor.toFixed(2)}× Symbolwechsel pro Bit)
                  </div>
                  <div>
                    <strong>Formel Latenz:</strong> t = {distanceKm.toLocaleString('de-DE')} km /{' '}
                    {speedKmPerSec.toLocaleString('de-DE')} km/s = {metricsCalc.propagationSec.toFixed(4)} s
                  </div>
                </div>

                {/* Parcel Comparison */}
                <div className="lab-panel">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <label htmlFor="parcel-hours" style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                      Vergleich Paketdienst-Transportzeit (h):
                    </label>
                    <input
                      id="parcel-hours"
                      type="number"
                      min={0}
                      max={500}
                      value={parcelHours}
                      onChange={(e) => setParcelHours(Math.max(0, Number(e.target.value)))}
                      style={{
                        width: '78px',
                        padding: '0.25rem 0.45rem',
                        borderRadius: 'var(--radius-sm)',
                        border: '1.5px solid var(--border-strong)',
                        background: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        fontFamily: 'var(--font-mono)',
                      }}
                    />
                  </div>
                  {parcelHours > 0 ? (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      Durchsatz Paketdienst bei {dataAmount} {dataUnit} in {parcelHours} h ({parcelHours * 3600} s):{' '}
                      <strong style={{ color: 'var(--text-primary)' }}>
                        {metricsCalc.parcelThroughputMbps.toFixed(2)} MBit/s
                      </strong>{' '}
                      —{' '}
                      {metricsCalc.parcelThroughputMbps > metricsCalc.effectiveRateMbps
                        ? 'der Paketdienst hat hier sogar den höheren Durchsatz!'
                        : `die Leitung (${metricsCalc.effectiveRateMbps.toFixed(2)} MBit/s) liegt vor dem Paketdienst.`}
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-tertiary)' }}>
                      Setze z. B. 72 h, um den Durchsatz einer physischen Festplatten-Lieferung zu vergleichen.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* =======================================================
            TAB 3: IPv4 / CIDR, ROUTING & ARP
           ======================================================= */}
        {activeTab === 'ipv4-arp' && (
          <>
            <div className="lab-controls">
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                IPv4-Presets:
              </span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => applyIpPreset('192.168.178.107', 24, '93.184.216.34')}
              >
                192.168.178.107/24 (Übung 7)
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => applyIpPreset('100.200.66.10', 18, '100.200.90.5')}
              >
                100.200.66.10/18 (VL)
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => applyIpPreset('130.97.16.132', 26, '130.97.16.150')}
              >
                130.97.16.132/26 (VL)
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => applyIpPreset('10.0.5.42', 8, '10.10.20.5')}
              >
                10.0.5.42/8
              </button>
            </div>

            <div className="lab-grid-2">
              {/* IPv4 + CIDR Input & Binary Split */}
              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px', gap: '0.6rem', alignItems: 'end' }}>
                  <div>
                    <label htmlFor="host-ip-input" style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                      Host-IPv4-Adresse (Schnittstelle <code className="inline-code">eno1</code>):
                    </label>
                    <input
                      id="host-ip-input"
                      type="text"
                      value={ipInput}
                      onChange={(e) => setIpInput(e.target.value)}
                      placeholder="192.168.178.107"
                      style={{
                        width: '100%',
                        padding: '0.45rem 0.65rem',
                        borderRadius: 'var(--radius-sm)',
                        border: `1.5px solid ${subnetCalc.isValid ? 'var(--border-strong)' : 'var(--danger)'}`,
                        background: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.88rem',
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor="cidr-select" style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                      CIDR (/n):
                    </label>
                    <select
                      id="cidr-select"
                      value={cidr}
                      onChange={(e) => setCidr(Number(e.target.value))}
                      style={{
                        width: '100%',
                        padding: '0.45rem 0.5rem',
                        borderRadius: 'var(--radius-sm)',
                        border: '1.5px solid var(--border-strong)',
                        background: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.88rem',
                      }}
                    >
                      {Array.from({ length: 23 }, (_, i) => i + 8).map((n) => (
                        <option key={n} value={n}>
                          /{n}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {!subnetCalc.isValid && (
                  <div className="lab-status-banner danger" style={{ fontSize: '0.78rem' }}>
                    Bitte eine gültige IPv4-Adresse mit 4 Oktetten (0–255) eingeben.
                  </div>
                )}

                <div className="lab-mono-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <div style={{ fontSize: '0.74rem', color: 'var(--code-muted)' }}>
                    Binäre Trennung: <span style={{ color: 'var(--syn-type)' }}>Netzanteil ({cidr} Bit)</span> ·{' '}
                    <span style={{ color: 'var(--syn-number)' }}>Hostanteil ({32 - cidr} Bit)</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--code-muted)', display: 'inline-block', width: '92px' }}>IP-Adresse:</span>
                    {renderBinaryBitsSplit(subnetCalc.ipBin, cidr)}
                  </div>
                  <div>
                    <span style={{ color: 'var(--code-muted)', display: 'inline-block', width: '92px' }}>Netzmaske:</span>
                    {renderBinaryBitsSplit(subnetCalc.maskBin, cidr)}
                  </div>
                  <div style={{ borderTop: '1px solid var(--code-border)', paddingTop: '0.3rem' }}>
                    <span style={{ color: 'var(--code-muted)', display: 'inline-block', width: '92px' }}>AND → Netz:</span>
                    {renderBinaryBitsSplit(subnetCalc.netBin, cidr)}
                  </div>
                </div>

                <div className="lab-grid-2" style={{ fontSize: '0.8rem' }}>
                  <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
                    <div style={{ color: 'var(--text-tertiary)', fontSize: '0.72rem' }}>Subnetzmaske</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{subnetCalc.maskStr}</div>
                  </div>
                  <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
                    <div style={{ color: 'var(--text-tertiary)', fontSize: '0.72rem' }}>Netzadresse</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{subnetCalc.netStr}/{cidr}</div>
                  </div>
                  <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
                    <div style={{ color: 'var(--text-tertiary)', fontSize: '0.72rem' }}>Broadcastadresse</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{subnetCalc.broadcastStr}</div>
                  </div>
                  <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
                    <div style={{ color: 'var(--text-tertiary)', fontSize: '0.72rem' }}>Nutzbare Hosts</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                      {subnetCalc.usableHosts.toLocaleString('de-DE')} ({subnetCalc.firstHost} – {subnetCalc.lastHost})
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                  <strong>Adressbereich:</strong> {subnetCalc.scopeLabel}
                </div>
              </div>

              {/* Routing Table & ARP Resolution */}
              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div>
                  <label htmlFor="dest-ip-input" style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                    Ziel-IP testen (Routing &amp; ARP-Auflösung):
                  </label>
                  <div className="lab-controls">
                    <input
                      id="dest-ip-input"
                      type="text"
                      value={destIpInput}
                      onChange={(e) => setDestIpInput(e.target.value)}
                      style={{
                        flex: 1,
                        minWidth: '140px',
                        padding: '0.42rem 0.6rem',
                        borderRadius: 'var(--radius-sm)',
                        border: `1.5px solid ${routingAndArp.isDestValid ? 'var(--border-strong)' : 'var(--danger)'}`,
                        background: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.86rem',
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setDestIpInput(subnetCalc.neighborStr)}
                    >
                      Selbes LAN
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setDestIpInput('10.10.42.8')}
                    >
                      10.10.42.8
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setDestIpInput('93.184.216.34')}
                    >
                      Internet
                    </button>
                  </div>
                </div>

                {/* ip route Table */}
                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    Routingtabelle (<code className="inline-code">ip route</code> · Longest Prefix Match):
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    {routingAndArp.routes.map((r) => {
                      const isWinner = r.id === routingAndArp.winner.id;
                      return (
                        <div
                          key={r.id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.45rem 0.6rem',
                            borderRadius: 'var(--radius-sm)',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.77rem',
                            background: isWinner ? 'var(--accent-soft)' : 'var(--bg-surface)',
                            border: `1.5px solid ${isWinner ? 'var(--accent)' : 'var(--border-subtle)'}`,
                          }}
                        >
                          <span>
                            <strong>{r.prefix}</strong> · {r.nextHop} ({r.iface})
                          </span>
                          {isWinner && <span className="badge badge-success">Treffer /{r.prefixLen}</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* ARP Process */}
                <div className={`lab-status-banner ${routingAndArp.isSameLan ? 'success' : 'info'}`} style={{ fontSize: '0.8rem' }}>
                  <div style={{ fontWeight: 700, marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Server size={15} />
                    {routingAndArp.isSameLan
                      ? `Ziel ${routingAndArp.destStr} liegt im selben Subnetz (${subnetCalc.netStr}/${cidr})`
                      : `Ziel ${routingAndArp.destStr} liegt in einem anderen Netz → Next-Hop ist Gateway ${routingAndArp.winner.nextHopIp}`}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <div>
                      1. <strong>ARP-Request (Broadcast FF:FF:FF:FF:FF:FF):</strong> „Wer hat{' '}
                      <code className="inline-code">{routingAndArp.winner.nextHopIp}</code>?“
                    </div>
                    <div>
                      2. <strong>ARP-Reply &amp; Cache (<code className="inline-code">ip neigh</code>):</strong>{' '}
                      <code className="inline-code">
                        {routingAndArp.winner.nextHopIp} dev eno1 lladdr {routingAndArp.winner.nextHopMac} REACHABLE
                      </code>{' '}
                      (vorher kurz <code className="inline-code">INCOMPLETE</code>).
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.2rem' }}>
                      <span>3.</span>
                      <strong>Ethernet-Frame:</strong>
                      <code className="inline-code">Dst-MAC = {routingAndArp.winner.nextHopMac}</code>
                      <ArrowRight size={13} />
                      <strong>IP-Paket:</strong>
                      <code className="inline-code">Dst-IP = {routingAndArp.destStr}</code>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* =======================================================
            TAB 4: IPv6 / EUI-64 / NDP & TCP 3-WEGE-HANDSHAKE
           ======================================================= */}
        {activeTab === 'ipv6-tcp' && (
          <div className="lab-grid-2">
            {/* Left: EUI-64, Solicited Node Multicast & IPv6 Shortener */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minWidth: 0 }}>
              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                  EUI-64-Autokonfiguration &amp; NDP Solicited-Node-Rechner
                </div>
                <div className="lab-controls">
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setMacInput('00-12-7F-EB-6B-40')}
                  >
                    Vorlesung: 00-12-7F-EB-6B-40
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setMacInput('00-60-97-02-6E-A5')}
                  >
                    NDP Host B: 00-60-97-02-6E-A5
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="ipv6-mac-input"
                    style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.25rem' }}
                  >
                    48-Bit-MAC-Adresse:
                  </label>
                  <input
                    id="ipv6-mac-input"
                    type="text"
                    value={macInput}
                    onChange={(e) => setMacInput(e.target.value)}
                    placeholder="00-12-7F-EB-6B-40"
                    style={{
                      width: '100%',
                      padding: '0.45rem 0.65rem',
                      borderRadius: 'var(--radius-sm)',
                      border: '1.5px solid var(--border-strong)',
                      background: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.82rem',
                    }}
                  />
                </div>

                {eui64Calc ? (
                  <div className="lab-status-banner info" style={{ fontSize: '0.79rem', overflowWrap: 'anywhere' }}>
                    <div>
                      <strong>1. + FF-FE mittig:</strong> <code className="inline-code">{eui64Calc.insertedStr}</code>
                    </div>
                    <div style={{ marginTop: '0.25rem' }}>
                      <strong>2. 7. Bit (U/L, 0x02) flippen:</strong>{' '}
                      <code className="inline-code">{eui64Calc.firstBefore} → {eui64Calc.firstAfter}</code> · EUI-64:{' '}
                      <code className="inline-code">{eui64Calc.euiStr}</code>
                    </div>
                    <div style={{ marginTop: '0.35rem' }}>
                      <strong>Link-Local IPv6:</strong>{' '}
                      <code className="inline-code">{eui64Calc.linkLocal}</code>
                    </div>
                    <div style={{ marginTop: '0.25rem' }}>
                      <strong>NDP Solicited Node IP:</strong>{' '}
                      <code className="inline-code">{eui64Calc.solNodeIp}</code>
                    </div>
                    <div style={{ marginTop: '0.25rem' }}>
                      <strong>Layer-2-Multicast-MAC:</strong>{' '}
                      <code className="inline-code">{eui64Calc.solNodeMac}</code>
                    </div>
                  </div>
                ) : (
                  <div className="lab-status-banner warning" style={{ fontSize: '0.79rem' }}>
                    Bitte eine gültige 48-Bit-MAC-Adresse eingeben (12 Hex-Ziffern mit <code className="inline-code">-</code> oder <code className="inline-code">:</code>).
                  </div>
                )}
              </div>

              <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                  IPv6-Adressverkürzer (Regel 1 &amp; 2)
                </div>
                <input
                  aria-label="Vollständige IPv6-Adresse"
                  type="text"
                  value={ipv6FullInput}
                  onChange={(e) => setIpv6FullInput(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.45rem 0.65rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid var(--border-strong)',
                    background: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.79rem',
                  }}
                />
                {ipv6ShortResult.valid ? (
                  <div style={{ fontSize: '0.79rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', overflowWrap: 'anywhere' }}>
                    <div>
                      <strong>Schritt 1 (führende Nullen weg):</strong>{' '}
                      <code className="inline-code">{ipv6ShortResult.step1}</code>
                    </div>
                    <div>
                      <strong>Schritt 2 (einmalig ::):</strong>{' '}
                      <code className="inline-code">{ipv6ShortResult.shortened}</code>
                    </div>
                  </div>
                ) : (
                  <div className="lab-status-banner warning" style={{ fontSize: '0.78rem' }}>
                    {ipv6ShortResult.error}
                  </div>
                )}
              </div>
            </div>

            {/* Right: TCP 3-Way Handshake, Data & FIN Teardown Stepper */}
            <div className="lab-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                  TCP 3-Wege-Handshake, Daten &amp; FIN-Abbau
                </div>
                <span className="badge badge-accent">Status: {currentTcp.state}</span>
              </div>

              <div className="lab-controls">
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={tcpStep === 0}
                  onClick={() => setTcpStep((s) => Math.max(0, s - 1))}
                >
                  <ChevronLeft size={14} />
                  Zurück
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  disabled={tcpStep === tcpSteps.length - 1}
                  onClick={() => setTcpStep((s) => Math.min(tcpSteps.length - 1, s + 1))}
                >
                  Nächster Schritt
                  <ChevronRight size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setTcpStep(0)}
                >
                  <RotateCcw size={13} />
                  Reset
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setClientIsn(clientIsn === 1000 ? 4200 : 1000);
                    setServerIsn(serverIsn === 5000 ? 9100 : 5000);
                  }}
                >
                  ISN wechseln (x={clientIsn}, y={serverIsn})
                </button>
              </div>

              {/* Active segment visualization */}
              <div
                key={tcpStep}
                className="reveal-soft"
                style={{
                  padding: '0.8rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--code-bg)',
                  border: '1.5px solid var(--code-border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-mono)', fontSize: '0.78rem', fontWeight: 700 }}>
                  <span style={{ color: 'var(--syn-type)' }}>Client (:51432)</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--syn-keyword)' }}>
                    {currentTcp.dir === 'c2s' ? (
                      <>
                        <span>Sendet Segment</span>
                        <ArrowRight size={15} />
                      </>
                    ) : (
                      <>
                        <ArrowLeft size={15} />
                        <span>Antwortet</span>
                      </>
                    )}
                  </span>
                  <span style={{ color: 'var(--syn-string)' }}>Server (:80 HTTP)</span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                  {(['SYN', 'ACK', 'FIN', 'PSH'] as const).map((flag) => {
                    const active = currentTcp.flags.includes(flag);
                    return (
                      <span
                        key={flag}
                        className={active ? 'token-pop' : undefined}
                        style={{
                          padding: '0.22rem 0.5rem',
                          borderRadius: 'var(--radius-sm)',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          border: `1px solid ${active ? 'var(--accent)' : 'var(--code-border)'}`,
                          background: active ? 'var(--accent-soft)' : 'transparent',
                          color: active ? 'var(--syn-type)' : 'var(--code-muted)',
                        }}
                      >
                        {flag}={active ? '1' : '0'}
                      </span>
                    );
                  })}
                  <span
                    style={{
                      padding: '0.22rem 0.5rem',
                      borderRadius: 'var(--radius-sm)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      background: 'var(--warning-soft)',
                      color: 'var(--syn-number)',
                      border: '1px solid var(--code-border)',
                    }}
                  >
                    Seq={currentTcp.seq}
                  </span>
                  <span
                    style={{
                      padding: '0.22rem 0.5rem',
                      borderRadius: 'var(--radius-sm)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      background: 'var(--info-soft)',
                      color: 'var(--syn-keyword)',
                      border: '1px solid var(--code-border)',
                    }}
                  >
                    Ack={currentTcp.ack}
                  </span>
                  <span
                    style={{
                      padding: '0.22rem 0.5rem',
                      borderRadius: 'var(--radius-sm)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.75rem',
                      color: 'var(--code-muted)',
                      border: '1px solid var(--code-border)',
                    }}
                  >
                    Daten={currentTcp.payload} B
                  </span>
                </div>
              </div>

              <div className="lab-status-banner info" style={{ fontSize: '0.8rem' }}>
                <strong>{currentTcp.title}:</strong> {currentTcp.note}
              </div>

              {/* Step selector list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                {tcpSteps.map((s, idx) => (
                  <button
                    key={s.title}
                    type="button"
                    onClick={() => setTcpStep(idx)}
                    style={{
                      textAlign: 'left',
                      padding: '0.38rem 0.6rem',
                      borderRadius: 'var(--radius-sm)',
                      border: `1.5px solid ${idx === tcpStep ? 'var(--accent)' : 'var(--border-subtle)'}`,
                      background: idx === tcpStep ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                      color: 'var(--text-primary)',
                      fontSize: '0.77rem',
                      fontWeight: idx === tcpStep ? 700 : 500,
                    }}
                  >
                    {s.title}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
