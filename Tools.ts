import { LatLng } from "leaflet";
import moment from "moment";
import _ from "lodash";

interface Attributes {
    [key: string]: number;
}

export default class Tools {
    public static generateUuid(mask: string = "xxxxxxxx"): string {
        return mask + "-xxxx-xxxx-xxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
            const d = new Date().getTime();
            // tslint:disable-next-line:no-bitwise
            const r = (d + Math.random() * 16) % 16 | 0;
            // tslint:disable-next-line:no-bitwise
            return (c === "x" ? r : (r & 0x3 | 0x8)).toString(16);
        });
    }

    public static generateFakeUuid(): string {
        return this.generateUuid("0FA4E1D0");
    }

    public static weeksCount(beginDate: string, endDate: string): number {
        const mBeginDate = moment(beginDate, "DD-MM-YYYY");
        const mEndDate = moment(endDate, "DD-MM-YYYY");
        return Math.ceil(mEndDate.diff(mBeginDate, "day") / 7);
    }

    public static processIrisAttributes(irisAttributes: Attributes, totalIrisAttributes: Attributes): Attributes {
        return {
            numberOfMen: this.getPercentageForAttribute(
                irisAttributes, totalIrisAttributes, "numberOfMen", "population",
            ),
            numberOfWomen: this.getPercentageForAttribute(
                irisAttributes, totalIrisAttributes, "numberOfWomen", "population",
            ),
            ageBetween0and17: this.getPercentageForAttribute(
                irisAttributes, totalIrisAttributes, "ageBetween0and17", "population",
            ),
            ageBetween18and24: this.getPercentageForAttribute(
                irisAttributes, totalIrisAttributes, "ageBetween18and24", "population",
            ),
            ageBetween25and39: this.getPercentageForAttribute(
                irisAttributes, totalIrisAttributes, "ageBetween25and39", "population",
            ),
            ageBetween40and54: this.getPercentageForAttribute(
                irisAttributes, totalIrisAttributes, "ageBetween40and54", "population",
            ),
            ageBetween55and64: this.getPercentageForAttribute(
                irisAttributes, totalIrisAttributes, "ageBetween55and64", "population",
            ),
            ageBetween65and79: this.getPercentageForAttribute(
                irisAttributes, totalIrisAttributes, "ageBetween65and79", "population",
            ),
            ageBetween80andMore: this.getPercentageForAttribute(
                irisAttributes, totalIrisAttributes, "ageBetween80andMore", "population",
            ),
            numberOfSecondaryHousing: this.getPercentageForAttribute(
                irisAttributes, totalIrisAttributes, "numberOfSecondaryHousing", "numberOfHousing",
            ),
            numberOfHouseBaseHousehold: this.getPercentageForAttributeWithAttributeDividerSum(
                irisAttributes, totalIrisAttributes, "numberOfHouseBaseHousehold", "numberOfApartmentBaseHousehold"
            ),
            numberOfApartmentBaseHousehold: this.getPercentageForAttributeWithAttributeDividerSum(
                irisAttributes, totalIrisAttributes, "numberOfApartmentBaseHousehold", "numberOfHouseBaseHousehold"
            ),
            numberOfOwner: this.getPercentageForAttributeWithAttributeDividerSum(
                irisAttributes, totalIrisAttributes, "numberOfOwner", "numberOfTenant"
            ),
            numberOfTenant: this.getPercentageForAttributeWithAttributeDividerSum(
                irisAttributes, totalIrisAttributes, "numberOfTenant", "numberOfOwner"
            ),
            numberOfFamilyWithChild: this.getPercentageForAttribute(
                irisAttributes, totalIrisAttributes, "numberOfFamilyWithChild", "numberOfFamily",
            ),
            numberOfActiveCSPP: this.getPercentageForAttributeCSPPopulation(
                irisAttributes, totalIrisAttributes, "numberOfActiveCSPP",
            ),
            numberOfActiveCSPM: this.getPercentageForAttributeCSPPopulation(
                irisAttributes, totalIrisAttributes, "numberOfActiveCSPM",
            ),
            numberOfRetiredBetween64andMore: this.getPercentageForAttribute(
                irisAttributes, totalIrisAttributes, "numberOfRetiredBetween64andMore", "ageBetween15andMore",
            ),
            numberOfUnactiveBetween15and64: this.getPercentageForAttribute(
                irisAttributes, totalIrisAttributes, "numberOfUnactiveBetween15and64", "ageBetween15andMore",
            ),
            numberOfStudentsAge18andMore: this.getPercentageForAttribute(
                irisAttributes, totalIrisAttributes, "numberOfStudentsAge18andMore", "ageBetween18andMore",
            ),
            ageBetween18andMore: this.getPercentageForAttribute(
                irisAttributes, totalIrisAttributes, "ageBetween18andMore", "population",
            ),
            numberOfActiveCsppHousehold: this.getPercentageForAttribute(
                irisAttributes, totalIrisAttributes, "numberOfActiveCsppHousehold", "numberOfHouseHold",
            ),
            numberOfActiveCspmHousehold: this.getPercentageForAttribute(
                irisAttributes, totalIrisAttributes, "numberOfActiveCspmHousehold", "numberOfHouseHold",
            ),
            ageBetween25AndMore: this.getPercentageForAgeOf25AndMore(
                irisAttributes, totalIrisAttributes, "population",
            ),
        };
    }

    public static processInseeAttributes(inseeAttributes: Attributes, inseeTotalAttributes: Attributes): Attributes {
        return {
            nbTaxableHousehold: this.getPercentageForAttribute(
                inseeAttributes, inseeTotalAttributes, "nbTaxableHousehold", "nbTaxHousehold"
            ),
            nbCampingPitches: this.getPercentageForAttribute(
                inseeAttributes, inseeTotalAttributes, "nbCampingPitches", "touristAccommodationCapacity"
            ),
            nbHotelBeds: this.getPercentageForAttribute(
                inseeAttributes, inseeTotalAttributes, "nbHotelBeds", "touristAccommodationCapacity"
            ),
            nbOtherAccommodations: this.getPercentageForAttribute(
                inseeAttributes, inseeTotalAttributes, "nbOtherAccommodations", "touristAccommodationCapacity"
            ),
            sumNumberOfSecondaryHousing: this.getPercentageForAttribute(
                inseeAttributes, inseeTotalAttributes, "sumNumberOfSecondaryHousing", "sumNumberOfHousing",
            ),
        }
    }

    public static getPercentageForAttribute(
        irisAttributes: Attributes,
        totalIrisAttributes: Attributes,
        attribute: string,
        divider: string,
    ): number {
        if (!irisAttributes[divider]) {
            irisAttributes[divider] = 1;
        }

        return 100 *
            (irisAttributes[attribute] / irisAttributes[divider])
            / (totalIrisAttributes[attribute] / totalIrisAttributes[divider]);
    }

    public static getPercentageForAttributeCSPPopulation(
        irisAttributes: Attributes,
        totalIrisAttributes: Attributes,
        attribute: string,
    ) {
        const cspSum = irisAttributes.numberOfActiveCSPP + irisAttributes.numberOfActiveCSPM
            + irisAttributes.numberOfRetiredBetween64andMore + irisAttributes.numberOfUnactiveBetween15and64;
        const totalCspSum = totalIrisAttributes.numberOfActiveCSPP + totalIrisAttributes.numberOfActiveCSPM
            + totalIrisAttributes.numberOfRetiredBetween64andMore + totalIrisAttributes.numberOfUnactiveBetween15and64;

        const irisPercentage = (irisAttributes[attribute] / cspSum) * 100;
        const totalPercentage = (totalIrisAttributes[attribute] / totalCspSum) * 100;

        return (irisPercentage / totalPercentage) * 100;
    }

    public static getPercentageForAttributeCSPHousehold(
        irisAttributes: Attributes,
        totalIrisAttributes: Attributes,
        attribute: string,
    ) {
        const cspSum = irisAttributes.numberOfActiveCsppHousehold + irisAttributes.numberOfActiveCspmHousehold;
        const totalCspSum = totalIrisAttributes.numberOfActiveCsppHousehold + totalIrisAttributes.numberOfActiveCspmHousehold;

        const irisPercentage = (irisAttributes[attribute] / cspSum) * 100;
        const totalPercentage = (totalIrisAttributes[attribute] / totalCspSum) * 100;

        return (irisPercentage / totalPercentage) * 100;
    }

    public static getPercentageForAttributeWithAttributeDividerSum(
        irisAttributes: Attributes,
        totalIrisAttributes: Attributes,
        attribute: string,
        divider: string,
    ) {
        const irisPercentage = (irisAttributes[attribute] / (irisAttributes[attribute] + irisAttributes[divider])) * 100;
        const totalPercentage = (totalIrisAttributes[attribute] / (totalIrisAttributes[attribute] + totalIrisAttributes[divider])) * 100;
        return (irisPercentage / totalPercentage) * 100;
    }

    public static getPercentageForAgeOf25AndMore(
        irisAttributes: Attributes,
        totalIrisAttributes: Attributes,
        divider: string,
    ): number {
        const irisAgeOf25AndMore = this.getAgeOf25AndMoreAttributes(irisAttributes);
        const totalAgeOf25AndMore = this.getAgeOf25AndMoreAttributes(totalIrisAttributes);

        const irisPercentage = (irisAgeOf25AndMore / irisAttributes[divider]) * 100;
        const totalPercentage = (totalAgeOf25AndMore / totalIrisAttributes[divider]) * 100;

        return (irisPercentage / totalPercentage) * 100;
    }

    public static getAgeOf25AndMoreAttributes(irisAttributes: Attributes): number {
        return irisAttributes.ageBetween25and39 + irisAttributes.ageBetween40and54
            + irisAttributes.ageBetween55and64 + irisAttributes.ageBetween65and79
            + irisAttributes.ageBetween80andMore;
    }
}
