import type { SeriesBrief } from '@/kinds/videos'

/** The public playlist, read on 2026-12-25, in the original order. The titles are the original ones without what all of them repeat. Only the names of the sections are ours. */
const playlist = 'https://www.youtube.com/playlist?list=PL6W8uoQQ2c61X_9e6Net0WdYZidm7zooW'

export default {
  title: 'Low Level Design',
  author: 'Shrayansh (Concept && Coding)',
  order: 5,
  roles: ['backend'],
  setting: 'SOLID, every classic design pattern, and the objects behind a parking lot, a chess game and BookMyShow, in Java.',
  seasons: [
    {
      title: 'First principles',
      playlist,
      videos: [
        { ep: 1, id: 'rliSgjoOFTs', title: 'Ultimate LLD and HLD Roadmap', length: '11:04' },
        { ep: 2, id: 'mQM3V8E13yc', title: 'What is LLD (Low Level Design)', length: '17:18' },
        { ep: 3, id: 'XI7zep97c-Y', title: 'SOLID Principles with Easy Examples', length: '19:03', language: 'Hindi' },
        { ep: 4, id: '129QkkXUHeQ', title: 'Liskov Substitution Principle (LSP) with Solution in Java', length: '8:56' },
      ],
    },
    {
      title: 'Four patterns to begin with',
      playlist,
      videos: [
        { ep: 5, id: 'u8DttUrXtEw', title: 'Strategy Design Pattern', length: '17:26', language: 'Hindi' },
        { ep: 6, id: 'Ep9_Zcgst3U', title: 'Observer Design Pattern', length: '34:34', language: 'Hindi' },
        { ep: 7, id: 'w6a9MXUwcfY', title: 'Decorator Design Pattern with Java Coding', length: '23:00', language: 'Hindi' },
        { ep: 8, id: '7g9S371qzwM', title: 'Factory Pattern vs Abstract Factory Pattern', length: '12:19', language: 'Hindi' },
      ],
    },
    {
      title: 'What interviewers ask for',
      playlist,
      videos: [
        { ep: 9, id: 'MtjZf7291zc', title: 'Parking Lot', length: '56:05', language: 'Hindi' },
        { ep: 10, id: 'x8N3fINNdTE', title: 'Design Tic Tac Toe game', length: '19:51', language: 'Hindi' },
        { ep: 11, id: '9ORcPv_Tbz8', title: 'Elevator System', length: '40:11', language: 'Hindi' },
        { ep: 12, id: 'J4GO6hmR6TA', title: 'Car Rental System', length: '36:56', language: 'Hindi' },
        { ep: 13, id: 'gvIn5QBdGDk', title: 'Design Logging System with Chain of Responsibility', length: '15:08', language: 'Hindi' },
        { ep: 14, id: '88bcV-XV0wo', title: 'Snake and Ladder game', length: '31:35', language: 'Hindi' },
        { ep: 15, id: 'AsAymWn7D40', title: 'Hashmap Internal Implementation in Java', length: '30:09', language: 'Hindi' },
        { ep: 16, id: '9MxHKlVc6ZM', title: 'Proxy Design Pattern', length: '11:49', language: 'Hindi' },
        { ep: 17, id: 'wCyzvDn3Pp8', title: 'BookMyShow', length: '35:57', language: 'Hindi' },
        { ep: 18, id: 'D3XhDu--uoI', title: 'Concurrency Control in Distributed System', length: '1:04:45' },
        { ep: 19, id: 'iDPhxhamuTo', title: 'Null Object Pattern', length: '12:04', language: 'Hindi' },
        { ep: 20, id: 'wOXs5Z_z0Ew', title: 'Design Vending Machine with State Design Pattern', length: '45:31', language: 'Hindi' },
        { ep: 21, id: 'JH7gcXeR3ds', title: 'ATM Low Level System Design', length: '44:32' },
        { ep: 22, id: 'kk6QkWxz5jM', title: 'Design Chess Game, mock interview', length: '1:07:24' },
      ],
    },
    {
      title: 'More patterns and designs',
      playlist,
      videos: [
        { ep: 23, id: 'FLkCkUY7Wu0', title: 'Design File System using Composite Design Pattern', length: '21:30' },
        { ep: 24, id: '8wrg7IsILhQ', title: 'Adapter Design Pattern with Examples', length: '16:45' },
        { ep: 25, id: 'I4xf4STXgmU', title: 'Splitwise', length: '50:04' },
        { ep: 26, id: '6UeDb7ORVPI', title: 'Splitwise Simplify Debt Algorithm', length: '32:07' },
        { ep: 27, id: 'qOLRxN5eVC0', title: 'Builder Design Pattern with Examples', length: '26:34' },
        { ep: 28, id: 'P0TJIONZi8E', title: 'Cricbuzz/CricInfo', length: '38:32' },
        { ep: 29, id: 'GYaBXK54eLo', title: 'Facade Design Pattern with Example', length: '23:23' },
        { ep: 30, id: 'SOw1_W0taBg', title: 'Bridge Design Pattern', length: '19:11' },
        { ep: 31, id: 'OuNOyFg942M', title: 'All Creational Design Patterns', length: '28:49' },
        { ep: 32, id: 'upfrQvOgC24', title: 'Bug in Double-Checked Locking of Singleton Pattern & its Fix', length: '19:59' },
        { ep: 33, id: 'DDKdMTFNvxc', title: 'Inventory Management System', length: '39:24' },
        { ep: 34, id: 'Mwm6tB3x1do', title: 'Design Word Processor using Flyweight Design Pattern', length: '31:03' },
        { ep: 35, id: 'E1lce5CWhE0', title: 'Design Undo, Redo feature with Command Pattern', length: '25:00' },
        { ep: 36, id: 'WxGtmIBZszk', title: 'All Structural Design Patterns', length: '51:14' },
      ],
    },
    {
      title: 'Patterns of behaviour',
      playlist,
      videos: [
        { ep: 37, id: 'X7shKHOaYtU', title: 'Iterator Design Pattern', length: '18:28' },
        { ep: 38, id: 'bKM2lFPPmmY', title: 'Design Online Auction System with Mediator Design Pattern', length: '20:00' },
        { ep: 39, id: 'EfQesfKZ3Jw', title: 'Apply Coupons on Shopping Cart products', length: '18:50' },
        { ep: 40, id: 'pDsz-AuFO0g', title: 'Visitor Design Pattern: Double Dispatch', length: '33:16' },
        { ep: 41, id: 'lJBbvb7p__o', title: 'MVC Design Pattern', length: '14:47' },
        { ep: 42, id: 'nTo7e2lpGZ4', title: 'Memento Design Pattern', length: '14:46' },
        { ep: 43, id: 'kwy-G1DEm0M', title: 'Template Method Design Pattern', length: '13:29' },
        { ep: 44, id: 'fFlPm0pzQYI', title: 'Interpreter Design Pattern', length: '16:35' },
        { ep: 45, id: 'DBDnUkTobaE', title: 'All Behavioral Design Patterns', length: '47:07' },
      ],
    },
    {
      title: 'At the end',
      playlist,
      videos: [
        { ep: 46, id: 'Qcr3FhS2vDQ', title: 'Payment Gateway', length: '47:09' },
        { ep: 47, id: 'obmc24IHqew', title: 'Object Pool Design Pattern', length: '19:33' },
        { ep: 48, id: 'MRx40JVmmF4', title: 'Mock Interview with Qualcomm Sr. Engineer: Design Meeting Scheduler', length: '37:23' },
      ],
    },
  ],
} satisfies SeriesBrief
