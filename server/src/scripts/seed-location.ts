import dataSource from '../config/database/database.config';
import { seedNepalLocation } from '../seeds/nepal-location.seed';

async function main(): Promise<void> {
  try {
    await dataSource.initialize();

    console.log('Starting Nepal location seeding...');

    await seedNepalLocation(dataSource);

    console.log('Nepal location seeding completed successfully.');
  } catch (error) {
    console.error('Nepal location seeding failed:', error);
    process.exitCode = 1;
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  }
}

void main();