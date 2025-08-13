#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// 색상 정의
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

// 로그 함수
function log(service, message, color = colors.reset) {
  const timestamp = new Date().toLocaleTimeString();
  console.log(`${color}[${timestamp}] [${service}]${colors.reset} ${message}`);
}

// 프로세스 관리자
class ProcessManager {
  constructor() {
    this.processes = new Map();
    this.setupExitHandlers();
  }

  setupExitHandlers() {
    process.on('SIGINT', () => this.shutdown());
    process.on('SIGTERM', () => this.shutdown());
    process.on('exit', () => this.shutdown());
  }

  async startService(name, config) {
    return new Promise((resolve, reject) => {
      log(name, `시작 중... (포트: ${config.port})`, colors.cyan);
      
      const env = { ...process.env, ...config.env };
      const child = spawn('npx', config.command.split(' '), {
        cwd: process.cwd(),
        env,
        stdio: ['pipe', 'pipe', 'pipe'],
        shell: true
      });

      child.stdout.on('data', (data) => {
        const output = data.toString().trim();
        if (output) {
          log(name, output, colors.green);
        }
      });

      child.stderr.on('data', (data) => {
        const output = data.toString().trim();
        if (output && !output.includes('Warning') && !output.includes('deprecated')) {
          log(name, `ERROR: ${output}`, colors.red);
        }
      });

      child.on('close', (code) => {
        if (code !== 0) {
          log(name, `프로세스 종료됨 (코드: ${code})`, colors.red);
        } else {
          log(name, '정상 종료됨', colors.yellow);
        }
        this.processes.delete(name);
      });

      child.on('error', (error) => {
        log(name, `실행 오류: ${error.message}`, colors.red);
        reject(error);
      });

      // 서비스 시작 확인을 위한 대기 시간
      setTimeout(() => {
        this.processes.set(name, child);
        log(name, '시작됨', colors.bright + colors.green);
        resolve();
      }, 2000);
    });
  }

  async shutdown() {
    if (this.processes.size === 0) return;
    
    console.log('\n' + colors.yellow + '모든 서비스를 종료합니다...' + colors.reset);
    
    for (const [name, process] of this.processes) {
      log(name, '종료 중...', colors.yellow);
      process.kill('SIGTERM');
    }

    // 강제 종료 대기
    setTimeout(() => {
      for (const [name, process] of this.processes) {
        if (!process.killed) {
          log(name, '강제 종료', colors.red);
          process.kill('SIGKILL');
        }
      }
      process.exit(0);
    }, 5000);
  }
}

// 메인 실행 함수
async function main() {
  console.log(colors.bright + colors.blue + '🚀 Senior Re-employment Platform 개발 환경 시작' + colors.reset);
  console.log('=====================================\n');

  const configPath = path.join(process.cwd(), 'dev-config.json');
  
  if (!fs.existsSync(configPath)) {
    console.error(colors.red + '설정 파일을 찾을 수 없습니다: dev-config.json' + colors.reset);
    process.exit(1);
  }

  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const manager = new ProcessManager();

  try {
    // 필수 서비스들 시작
    console.log(colors.bright + '필수 서비스 시작 중...' + colors.reset);
    for (const serviceName of config.development.required) {
      const serviceConfig = config.services[serviceName];
      if (serviceConfig) {
        await manager.startService(serviceName, serviceConfig);
      }
    }

    console.log('\n' + colors.bright + colors.green + '✅ 모든 필수 서비스가 시작되었습니다!' + colors.reset);
    console.log('\n📍 서비스 접속 정보:');
    console.log(`   • 클라이언트: ${colors.cyan}http://localhost:5175${colors.reset}`);
    console.log(`   • API 서버: ${colors.cyan}http://localhost:5009${colors.reset}`);
    console.log(`   • API 문서: ${colors.cyan}http://localhost:5009/api/health${colors.reset}`);
    
    console.log('\n' + colors.yellow + '개발 서버가 실행 중입니다. Ctrl+C로 종료하세요.' + colors.reset);
    console.log('=====================================\n');

  } catch (error) {
    console.error(colors.red + `서비스 시작 오류: ${error.message}` + colors.reset);
    process.exit(1);
  }
}

// 실행
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { ProcessManager };
