import { registerDecorator, ValidationArguments, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface } from "class-validator";


export function AtLeastOne(requiredFeilds: string[], ValidationOptions?: ValidationOptions) {
    return function (constructor:Function) {
        registerDecorator({
            target: constructor,
            propertyName: "",
            options: ValidationOptions,
            constraints:requiredFeilds,
            validator: {
                validate(value: string, args: ValidationArguments) {
                    return requiredFeilds.some((feild) => args.object[feild]);
                },
                defaultMessage(args: ValidationArguments) {
                    return `at least one of ${args.constraints.join(", ")} is required`;
                }
            },
        })

    }

}