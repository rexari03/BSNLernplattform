import React from 'react';
import { LabId, LabProps } from '../types/course';
import { ShellSyscallLab } from './ShellSyscallLab';
import { ProcessSchedulerLab } from './ProcessSchedulerLab';
import { VirtualMemoryLab } from './VirtualMemoryLab';
import { FilesystemRaidLab } from './FilesystemRaidLab';
import { NetworkStackLab } from './NetworkStackLab';

export interface LabMeta {
  id: LabId;
  chapterNumber: number;
  chapterId: string;
  title: string;
  subtitle: string;
  topics: string[];
  defaultTab: string;
}

export const LAB_METADATA: LabMeta[] = [
  {
    id: 'shell-syscalls',
    chapterNumber: 1,
    chapterId: 'ch1-einfuehrung-shell',
    title: 'Shell-Datenströme & Syscall-/Interrupt-Labor',
    subtitle: 'User-/System-Mode, Hardware- & Software-Interrupts, Polling vs. Interrupts & Shell-Pipelines',
    topics: ['System-Mode & Interrupts', 'stdin/stdout/stderr (0/1/2)', 'Pipes, Quoting & $?'],
    defaultTab: 'interrupts',
  },
  {
    id: 'process-scheduler',
    chapterNumber: 2,
    chapterId: 'ch2-prozesse',
    title: 'Prozesszustände, CPU-Scheduler & fork()-Labor',
    subtitle: '5-Zustands-Automat, Gantt-Chart-Simulator (FCFS/SJF/RR/Prio), Overhead & fork()/Signale',
    topics: ['Zustandsübergänge', 'Dispatcher-Overhead', 'fork() & Job-Control'],
    defaultTab: 'states',
  },
  {
    id: 'virtual-memory',
    chapterNumber: 3,
    chapterId: 'ch3-hauptspeicher',
    title: 'MMU, Paging & Speicherverwaltungs-Labor',
    subtitle: 'Logische → physische Adresse (p | d), Fit-Strategien & Kompaktierung, FIFO/LRU/Optimal',
    topics: ['Paging & Page Faults', 'First/Best/Next-Fit', 'Belady-Anomalie'],
    defaultTab: 'paging',
  },
  {
    id: 'filesystem-raid',
    chapterNumber: 4,
    chapterId: 'ch4-dateisysteme',
    title: 'Dateisystem-, Rechte- & RAID/LVM-Werkbank',
    subtitle: 'UNIX-chmod-Matrix (4/2/1), Inodes & Hard-/Soft-Links, RAID 0/1/5 & LVM-Schichten',
    topics: ['chmod Oktal & rwx', 'Inodes & Links', 'RAID 0/1/5 & LVM'],
    defaultTab: 'chmod',
  },
  {
    id: 'network-stack',
    chapterNumber: 5,
    chapterId: 'ch5-netze',
    title: 'OSI-Stack-, DNS/DHCP- & Firewall-Labor',
    subtitle: 'Kapselungs-Tracer, Latenz/Codierung, IPv4/ARP, IPv6/TCP, DNS- & DHCP-Abläufe sowie Stateful Firewalls & iptables',
    topics: ['OSI, IPv4/IPv6 & TCP', 'DNS & DHCP (v4/v6)', 'Stateful Firewall & iptables'],
    defaultTab: 'osi',
  },
];

export const LAB_COMPONENTS: Record<LabId, React.FC<LabProps>> = {
  'shell-syscalls': ShellSyscallLab,
  'process-scheduler': ProcessSchedulerLab,
  'virtual-memory': VirtualMemoryLab,
  'filesystem-raid': FilesystemRaidLab,
  'network-stack': NetworkStackLab,
};

export function getLabMeta(labId: LabId): LabMeta | undefined {
  return LAB_METADATA.find((m) => m.id === labId);
}
