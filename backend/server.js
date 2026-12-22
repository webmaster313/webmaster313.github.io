const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
const app = express();
const required = ['DATABASE_URL','JWT_SECRET','FRONTEND_ORIGIN'];
for (const key of required) if (!process.env[key]) { console.error(`Missing environment variable: ${key}`); process.exit(1); }
if (process.env.JWT_SECRET.length < 40) { console.error('JWT_SECRET must be at least 40 characters'); process.exit(1); }
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: true } : undefined, max: 8, idleTimeoutMillis: 30000, connectionTimeoutMillis: 5000 });
app.disable('x-powered-by'); app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_ORIGIN.split(',').map(x=>x.trim()), methods:['GET','POST'], allowedHeaders:['Content-Type','Authorization'] }));
app.use(express.json({ limit:'12kb' }));
const limiter = rateLimit({ windowMs: 15*60*1000, limit: 12, standardHeaders:'draft-7', legacyHeaders:false, message:{message:'تعداد درخواست‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.'} });
app.use('/api/auth',limiter); app.use('/api/comments',limiter);
const emailOk = s => typeof s==='string' && s.length<=120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const clean = s => typeof s==='string' ? s.trim() : '';
app.get('/api/health',(req,res)=>res.json({ok:true,service:'webmaster-api'}));
app.post('/api/auth/register',async(req,res)=>{
 try {
  const name=clean(req.body.name), email=clean(req.body.email).toLowerCase(), password=req.body.password;
  if(name.length<2||name.length>50||!emailOk(email)||typeof password!=='string'||password.length<10||password.length>72) return res.status(400).json({message:'اطلاعات واردشده معتبر نیست؛ رمز عبور باید حداقل ۱۰ کاراکتر باشد.'});
  const hash=await bcrypt.hash(password,12);
  const result=await pool.query('INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) RETURNING id,name,email,created_at',[name,email,hash]);
  return res.status(201).json({message:'حساب کاربری با موفقیت ساخته شد.',user:result.rows[0]});
 } catch(e) { if(e.code==='23505') return res.status(409).json({message:'این ایمیل قبلاً ثبت شده است.'}); console.error(e); return res.status(500).json({message:'خطای داخلی سرور.'}); }
});
app.post('/api/auth/login',async(req,res)=>{
 try { const email=clean(req.body.email).toLowerCase(), password=req.body.password; if(!emailOk(email)||typeof password!=='string') return res.status(400).json({message:'اطلاعات ورود معتبر نیست.'});
  const r=await pool.query('SELECT id,name,email,password_hash FROM users WHERE email=$1',[email]); if(!r.rowCount||!await bcrypt.compare(password,r.rows[0].password_hash)) return res.status(401).json({message:'ایمیل یا رمز عبور اشتباه است.'});
  const u=r.rows[0], token=jwt.sign({sub:String(u.id),email:u.email},process.env.JWT_SECRET,{expiresIn:'2h',issuer:'webmaster-api',audience:'webmaster-site'}); return res.json({message:'ورود موفق بود.',token,user:{id:u.id,name:u.name,email:u.email}});
 } catch(e){console.error(e);return res.status(500).json({message:'خطای داخلی سرور.'});}
});
app.post('/api/comments',async(req,res)=>{
 try { const name=clean(req.body.name),email=clean(req.body.email).toLowerCase(),type=clean(req.body.type)||'comment',message=clean(req.body.message); if(name.length<2||name.length>50||!emailOk(email)||!['comment','question','suggestion'].includes(type)||message.length<5||message.length>2000) return res.status(400).json({message:'لطفاً همه فیلدها را درست و کامل وارد کنید.'});
  await pool.query('INSERT INTO comments(name,email,type,message) VALUES($1,$2,$3,$4)',[name,email,type,message]); return res.status(201).json({message:'پیام دریافت شد و پس از بررسی مدیر منتشر می‌شود.'});
 }catch(e){console.error(e);return res.status(500).json({message:'خطای داخلی سرور.'});}
});
app.get('/api/comments',async(req,res)=>{try{const r=await pool.query('SELECT name,message,created_at FROM comments WHERE approved=TRUE ORDER BY created_at DESC LIMIT 20');res.set('Cache-Control','public, max-age=60');res.json({comments:r.rows});}catch(e){console.error(e);res.status(500).json({message:'خطای داخلی سرور.'});}});
app.use((err,req,res,next)=>{console.error(err);res.status(400).json({message:'درخواست نامعتبر است.'});});
const port=Number(process.env.PORT)||3000;app.listen(port,'0.0.0.0',()=>console.log(`Web Master API listening on ${port}`));
