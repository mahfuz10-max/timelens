import { db, seed } from '../services/db'
db()
  .then(seed)
  .then(() => {
    console.log('Indexes and catalog ready')
    process.exit(0)
  })
  .catch(() => {
    console.error('Could not initialize database. Check Atlas access, indexes and credentials.')
    process.exit(1)
  })
