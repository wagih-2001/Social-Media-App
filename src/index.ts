import { boostrap } from './app.controller';

boostrap().catch((error: unknown) => {
  console.log(' Failed to start application :', error);
  process.exit(1);
  
});
