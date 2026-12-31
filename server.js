const http = require('node:http');
const { handle, isCloud } = require('./app-handler');
http.createServer(handle).listen(process.env.PORT || 3000, process.env.HOST || '127.0.0.1', function(){
  console.log('Lunara storage: '+(isCloud()?'Supabase':'SQLite'));
  console.log('Lunara is running on http://'+(process.env.HOST || '127.0.0.1')+':'+(process.env.PORT || 3000));
});
