import { NextRequest, NextResponse } from 'next/server';

// 微信JSSDK配置
const WECHAT_APPID = process.env.NEXT_PUBLIC_WECHAT_APPID || '';
const WECHAT_APPSECRET = process.env.WECHAT_APPSECRET || '';

// 缓存access_token和jsapi_ticket
let accessTokenCache: { token: string; expiresAt: number } | null = null;
let jsapiTicketCache: { ticket: string; expiresAt: number } | null = null;

// 获取access_token
async function getAccessToken(): Promise<string> {
  const now = Date.now();

  // 检查缓存
  if (accessTokenCache && accessTokenCache.expiresAt > now) {
    return accessTokenCache.token;
  }

  const url = `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${WECHAT_APPID}&secret=${WECHAT_APPSECRET}`;

  const response = await fetch(url);
  const data = await response.json();

  if (data.errcode) {
    throw new Error(`获取access_token失败: ${data.errmsg}`);
  }

  // 缓存access_token（提前5分钟过期）
  accessTokenCache = {
    token: data.access_token,
    expiresAt: now + (data.expires_in - 300) * 1000,
  };

  return data.access_token;
}

// 获取jsapi_ticket
async function getJsapiTicket(): Promise<string> {
  const now = Date.now();

  // 检查缓存
  if (jsapiTicketCache && jsapiTicketCache.expiresAt > now) {
    return jsapiTicketCache.ticket;
  }

  const accessToken = await getAccessToken();
  const url = `https://api.weixin.qq.com/cgi-bin/ticket/getticket?access_token=${accessToken}&type=jsapi`;

  const response = await fetch(url);
  const data = await response.json();

  if (data.errcode) {
    throw new Error(`获取jsapi_ticket失败: ${data.errmsg}`);
  }

  // 缓存jsapi_ticket（提前5分钟过期）
  jsapiTicketCache = {
    ticket: data.ticket,
    expiresAt: now + (data.expires_in - 300) * 1000,
  };

  return data.ticket;
}

// 生成签名
function generateSignature(ticket: string, nonceStr: string, timestamp: number, url: string): string {
  const crypto = require('crypto');

  const str = `jsapi_ticket=${ticket}&noncestr=${nonceStr}&timestamp=${timestamp}&url=${url}`;
  const signature = crypto.createHash('sha1').update(str).digest('hex');

  return signature;
}

// 生成随机字符串
function generateNonceStr(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url } = body;

    if (!url) {
      return NextResponse.json(
        { error: '缺少url参数' },
        { status: 400 }
      );
    }

    if (!WECHAT_APPID || !WECHAT_APPSECRET) {
      return NextResponse.json(
        { 
          error: '微信配置缺失',
          appId: 'your_app_id', // 返回示例，实际需要配置环境变量
          timestamp: Date.now(),
          nonceStr: generateNonceStr(),
          signature: 'demo_signature'
        },
        { status: 200 }
      );
    }

    // 获取jsapi_ticket
    const jsapiTicket = await getJsapiTicket();

    // 生成签名
    const nonceStr = generateNonceStr();
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = generateSignature(jsapiTicket, nonceStr, timestamp, url);

    return NextResponse.json({
      appId: WECHAT_APPID,
      timestamp,
      nonceStr,
      signature,
    });
  } catch (error) {
    console.error('获取微信签名失败:', error);
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}
