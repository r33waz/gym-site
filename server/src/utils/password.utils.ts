import * as bcrypt from 'bcrypt';
import {
  randomInt,
} from 'node:crypto';

const SALT_ROUNDS = 12;
const ALPHABET ='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*()_+<>';

//  hash password
export const generatePassword = async (password: string): Promise<string> => {
  return await bcrypt.hash(password, SALT_ROUNDS);
};

//  compare password
export const comparePassword = async (
  password: string,
  hashedPassword: string,
): Promise<boolean> => {
  return await bcrypt.compare(password, hashedPassword);
};

export const generateRamdomPassword = (length=10):string =>{
  let randomPassword = ""
  for (let i = 0 ; i<length ; i++){
    randomPassword += ALPHABET[randomInt(0, ALPHABET.length)];
  }
  return randomPassword
}