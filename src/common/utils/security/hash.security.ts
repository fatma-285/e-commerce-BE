import { compareSync, hashSync } from "bcrypt";

export const Hash=({
    plainText,
    saltRounds=Number(process.env.SALT_ROUNDS!)
}:{
    plainText:string,
    saltRounds?:number
}):string=>{
 return hashSync(plainText.toString(),Number(saltRounds));
}

export const Compare=({
    plainText,
    cipherText
}:{
    plainText:string,
    cipherText:string
}):boolean=>{
    return compareSync(plainText,cipherText);
}