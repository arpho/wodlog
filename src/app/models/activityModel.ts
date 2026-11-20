import { PrModel } from "./Pr"

export class ActivityModel{
  descrizione = ""
  date: number = new Date().getTime()
  key = ""
  girl = false
  hero = false
  typePr: "regular"|"benchmark" = "regular";
  prList:PrModel[] = [];
  unity:" Kg "|" sec " = " Kg ";
  constructor(args?:{}){

    this.build(args);

  }
  set id(id:string){
    this.key = id
  }

  get id(){
    return this.key
  }
  build(args?:{}){
   Object.assign(this, args);
   if(args){
this.prList = this.prList?.map((pr)=>{
  return new PrModel(pr)});

   }
   return this
  }
  setKey(key:string){
    this.id = key;
    return this;
  }

  getMax4Kg(){
    if (!this.prList || this.prList.length === 0) return null;
    return [...this.prList].sort((a,b)=>b.date - a.date).sort((a,b) => {
      return Number(b.prestazione) - Number(a.prestazione)})[0];
  }
  getMax4Sec(){
    if (!this.prList || this.prList.length === 0) return null;
    return [...this.prList].sort((a,b) => Number(a.prestazione) - Number(b.prestazione))[0];
  }
  getMaxPr(){
    return this.unity?.includes("sec") ? this.getMax4Sec() : this.getMax4Kg();
  }
  getLastPr(){
    if (!this.prList || this.prList.length === 0) return null;
    return [...this.prList].sort((a, b) => b.date - a.date)[0];
  }
  serialize(){
    return {
      key: this.id,
      descrizione:this.descrizione,
      date: this.date,
      girl: this.girl,
      hero:this.hero,
      unity: this.unity,
      typePr:this.typePr,
      prList: this.prList.map((pr) => pr.serialize()
    )
    }
  }
  get stringifiedDate(){
    return new Date(this.date).toLocaleDateString();
  }
  set stringifiedDate(date:string){
    this.date = new Date(date).getTime();
  }

}
