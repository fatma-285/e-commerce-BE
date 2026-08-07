import { ValidatorConstraint, ValidatorConstraintInterface, ValidationArguments } from "class-validator";

@ValidatorConstraint({ name: "ValidateIds", async: false })
export class ValidateCouponDate implements ValidatorConstraintInterface {
    validate(value: string[], args: ValidationArguments) {
        const obj=args.object as any;
        const fromDate=new Date(obj.fromDate)
        const toDate=new Date(obj.toDate)
        const now=new Date()
        return fromDate>=now&&fromDate<toDate
    }
    defaultMessage(args: ValidationArguments) {
        return `from Date must be less than to date and greater than or equal to current date`;
    }
}