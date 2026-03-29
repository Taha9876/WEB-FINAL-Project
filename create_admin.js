// Script to create admin user
// Run: node create_admin.js

const SUPABASE_URL = 'https://mnxuktqcqpcitynnbwhw.supabase.co';
const SUPABASE_KEY = 'sb_publishable_ep3UYlzJZkRcUqYx9Oii-Q_Mwt12AJE';

async function createAdmin() {
  console.log('Creating admin user: admin123@gmail.com ...');

  const response = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': SUPABASE_KEY,
    },
    body: JSON.stringify({
      email: 'admin123@gmail.com',
      password: 'admin123',
      data: {
        name: 'Admin User',
        role: 'admin',
      }
    }),
  });

  const data = await response.json();

  if (response.ok) {
    console.log('✅ Admin user created successfully!');
    console.log('   Email: admin123@gmail.com');
    console.log('   Password: admin123');
    console.log('   User ID:', data.id || data.user?.id);

    // Now update the profile to set role = admin
    if (data.id || data.user?.id) {
      const userId = data.id || data.user.id;
      
      // Wait for trigger to create profile
      await new Promise(r => setTimeout(r, 2000));

      const updateRes = await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${userId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${SUPABASE_KEY}`,
          'Prefer': 'return=representation',
        },
        body: JSON.stringify({ role: 'admin', name: 'Admin User' }),
      });

      if (updateRes.ok) {
        console.log('✅ Profile role set to admin!');
      } else {
        const err = await updateRes.text();
        console.log('⚠️  Profile update response:', err);
        console.log('   You may need to update the role manually in Supabase dashboard');
      }
    }
  } else {
    if (data.msg?.includes('already registered') || data.message?.includes('already registered') || JSON.stringify(data).includes('already')) {
      console.log('ℹ️  User already exists. Try logging in with admin123@gmail.com / admin123');
    } else {
      console.log('❌ Error:', JSON.stringify(data, null, 2));
    }
  }
}

createAdmin().catch(console.error);
