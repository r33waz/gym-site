import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { DataSource, ObjectLiteral, Repository } from 'typeorm';

import { Province } from '../module/common/location/entities/province.entity';
import { District } from '../module/common/location/entities/district.entity';
import { Municipality } from '../module/common/location/entities/municipality.entity';
import { Ward } from '../module/common/location/entities/ward.entity';

type LocationSeedSnapshot = {
  metadata: {
    counts: {
      provinces: number;
      districts: number;
      municipalities: number;
      wards: number;
    };
  };
  provinces: Array<{
    nameEn: string;
    nameNe: string;
    slug: string;
  }>;
  districts: Array<{
    provinceNameEn: string;
    nameEn: string;
    nameNe: string;
    slug: string;
  }>;
  municipalities: Array<{
    districtNameEn: string;
    provinceNameEn: string;
    nameEn: string;
    nameNe: string;
    type: string;
    typeNe: string;
    wardCount: number;
    slug: string;
  }>;
  wards: Array<{
    municipalityNameEn: string;
    districtNameEn: string;
    provinceNameEn: string;
    wardNumber: number;
    wardNumberNe: string;
  }>;
};

const SNAPSHOT_PATH = resolve(process.cwd(), 'src/constant/seed-data/nepal-location.seed.json');

const CHUNK_SIZE = 500;

async function readSnapshot(): Promise<LocationSeedSnapshot> {
  const raw = await readFile(SNAPSHOT_PATH, 'utf8');
  return JSON.parse(raw) as LocationSeedSnapshot;
}

async function saveInChunks<T extends ObjectLiteral>(
  repository: Repository<T>,
  records: T[],
): Promise<void> {
  for (let index = 0; index < records.length; index += CHUNK_SIZE) {
    await repository.save(records.slice(index, index + CHUNK_SIZE));
  }
}

export async function seedNepalLocation(dataSource: DataSource): Promise<void> {
  const snapshot = await readSnapshot();
  const expected = snapshot.metadata.counts;

  if (
    snapshot.provinces.length !== expected.provinces ||
    snapshot.districts.length !== expected.districts ||
    snapshot.municipalities.length !== expected.municipalities ||
    snapshot.wards.length !== expected.wards
  ) {
    throw new Error('Location snapshot counts do not match its metadata.');
  }

  await dataSource.transaction(async (manager) => {
    const provinceRepository = manager.getRepository(Province);
    const districtRepository = manager.getRepository(District);
    const municipalityRepository = manager.getRepository(Municipality);
    const wardRepository = manager.getRepository(Ward);

    // 1. Save provinces.
    const existingProvinces = await provinceRepository.find();

    const provinceBySlug = new Map(existingProvinces.map((item) => [item.slug, item]));

    const provinceRecords = snapshot.provinces.map((item) => {
      const existing = provinceBySlug.get(item.slug);

      return provinceRepository.create({
        ...(existing ? { id: existing.id } : {}),
        nameEn: item.nameEn,
        nameNe: item.nameNe,
        slug: item.slug,
      });
    });

    await saveInChunks(provinceRepository, provinceRecords);

    const provinces = await provinceRepository.find();

    const provinceIdByName = new Map(provinces.map((item) => [item.nameEn, item.id]));

    // 2. Save districts.
    const existingDistricts = await districtRepository.find({
      relations: { province: true },
    });

    const districtByKey = new Map(
      existingDistricts.map((item) => [`${item.province.id}:${item.slug}`, item]),
    );

    const districtRecords = snapshot.districts.map((item) => {
      const provinceId = provinceIdByName.get(item.provinceNameEn);

      if (!provinceId) {
        throw new Error(`Province not found: ${item.provinceNameEn}`);
      }

      const existing = districtByKey.get(`${provinceId}:${item.slug}`);

      return districtRepository.create({
        ...(existing ? { id: existing.id } : {}),
        nameEn: item?.nameEn,
        nameNe: item?.nameNe,
        slug: item?.slug,
        province: { id: provinceId },
      });
    });

    await saveInChunks(districtRepository, districtRecords);

    const districts = await districtRepository.find({
      relations: { province: true },
    });

    const districtIdByKey = new Map(
      districts.map((item) => [`${item.province.id}:${item.nameEn}`, item.id]),
    );

    // 3. Save municipalities.
    const existingMunicipalities = await municipalityRepository.find({
      relations: { district: true },
    });

    const municipalityByKey = new Map(
      existingMunicipalities.map((item) => [`${item.district.id}:${item.slug}`, item]),
    );

    const municipalityRecords = snapshot.municipalities.map((item) => {
      const provinceId = provinceIdByName.get(item.provinceNameEn);

      if (!provinceId) {
        throw new Error(`Province not found: ${item.provinceNameEn}`);
      }

      const districtId = districtIdByKey.get(`${provinceId}:${item.districtNameEn}`);

      if (!districtId) {
        throw new Error(`District not found: ${item.districtNameEn}`);
      }

      const existing = municipalityByKey.get(`${districtId}:${item.slug}`);

      return municipalityRepository.create({
        ...(existing ? { id: existing.id } : {}),
        nameEn: item.nameEn,
        nameNe: item.nameNe,
        slug: item.slug,
        type: item.type,
        typeNe: item.typeNe,
        wardCount: item.wardCount,
        district: { id: districtId },
      });
    });

    await saveInChunks(municipalityRepository, municipalityRecords);

    const municipalities = await municipalityRepository.find({
      relations: { district: true },
    });

    const municipalityIdByKey = new Map(
      municipalities.map((item) => [`${item.district.id}:${item.nameEn}`, item.id]),
    );

    // 4. Save wards.
    const existingWards = await wardRepository.find({
      relations: { municipality: true },
    });

    const wardByKey = new Map(
      existingWards.map((item) => [`${item.municipality.id}:${item.wardNumber}`, item]),
    );

    const wardRecords = snapshot.wards.map((item) => {
      const provinceId = provinceIdByName.get(item.provinceNameEn);

      if (!provinceId) {
        throw new Error(`Province not found: ${item.provinceNameEn}`);
      }

      const districtId = districtIdByKey.get(`${provinceId}:${item.districtNameEn}`);

      if (!districtId) {
        throw new Error(`District not found: ${item.districtNameEn}`);
      }

      const municipalityId = municipalityIdByKey.get(`${districtId}:${item.municipalityNameEn}`);

      if (!municipalityId) {
        throw new Error(`Municipality not found: ${item.municipalityNameEn}`);
      }

      const existing = wardByKey.get(`${municipalityId}:${item.wardNumber}`);

      return wardRepository.create({
        ...(existing ? { id: existing.id } : {}),
        wardNumber: item.wardNumber,
        wardNumberNe: item.wardNumberNe,
        municipality: { id: municipalityId },
      });
    });

    await saveInChunks(wardRepository, wardRecords);

    // 5. Verify the inserted records.
    const [provinceCount, districtCount, municipalityCount, wardCount] = await Promise.all([
      provinceRepository.count(),
      districtRepository.count(),
      municipalityRepository.count(),
      wardRepository.count(),
    ]);

    const actual = {
      provinces: provinceCount,
      districts: districtCount,
      municipalities: municipalityCount,
      wards: wardCount,
    };

    for (const [key, expectedCount] of Object.entries(expected)) {
      const actualCount = actual[key as keyof typeof actual];

      if (actualCount < expectedCount) {
        throw new Error(
          `Seed verification failed: ${key} expected at least ${expectedCount}, got ${actualCount}.`,
        );
      }
    }

    console.log('Nepal location seed completed successfully.');
    console.table(actual);
  });
}
